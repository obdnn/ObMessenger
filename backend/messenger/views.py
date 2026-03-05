from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import Chat, Message
from .serializers import ChatListSerializer, UserChatSerializer
from django.contrib.auth import get_user_model
from django.db.models import Max

User = get_user_model()


class ChatListView(generics.ListAPIView):
    serializer_class = ChatListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return self.request.user.chats.annotate(
            last_msg_time=Max('messages__sent_at')
        ).order_by('-last_msg_time')


class GetOrCreateChatView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, target_user_id):
        target_user = get_object_or_404(User, id=target_user_id)
        current_user = request.user

        if target_user == current_user:
            return Response(
                {"error": "You cannot create a chat with yourself"},
                status=status.HTTP_400_BAD_REQUEST
            )

        chat = Chat.objects.filter(participants=current_user).filter(participants=target_user).first()

        if not chat:
            chat = Chat.objects.create()
            chat.participants.add(current_user, target_user)

        serializer = ChatListSerializer(chat, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)


class UserSearchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        query = request.query_params.get('query', '').strip()

        if len(query) == 0:
            return Response([])

        users = User.objects.filter(
            username__icontains=query
        ).exclude(id=request.user.id)[:10]

        serializer = UserChatSerializer(users, many=True)
        return Response(serializer.data)


class ChatDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, chat_id):
        chat = get_object_or_404(Chat, id=chat_id, participants=request.user)
        chat.delete()
        return Response({"message": "Chat deleted"}, status=status.HTTP_204_NO_CONTENT)


class MarkChatReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, chat_id):
        chat = get_object_or_404(Chat, id=chat_id, participants=request.user)

        messages_to_update = Message.objects.filter(
            chat=chat,
            is_read=False
        ).exclude(
            sender=request.user
        )

        messages_to_update.update(is_read=True)

        return Response({"status": "ok", "message": "Counter reset"})
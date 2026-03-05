import rest_framework_simplejwt.tokens
from django.conf import settings
from rest_framework import status
from rest_framework.views import APIView
from rest_framework import generics
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import UserSerializer, CustomTokenObtainPairSerializer, FriendshipSerializer
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from django.db.models import Q
from .models import User, Friendship
from google.oauth2 import id_token
from google.auth.transport import requests


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class CreateUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]


class UserDelete(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class CurrentUser(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'phone': user.phone,
            'avatar': request.build_absolute_uri(user.avatar.url) if user.avatar else None,
        })


class UpdateUser(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        return Response({
            'id': instance.id,
            'username': instance.username,
            'email': instance.email,
            'phone': instance.phone,
            'avatar': request.build_absolute_uri(instance.avatar.url) if instance.avatar else None,
        })


class ChangePassword(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not new_password or len(new_password) < 8:
            return Response(
                {"message": "Password must be at least 8 characters"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.has_usable_password():
            if not old_password or not user.check_password(old_password):
                return Response(
                    {"message": "Incorrect old password"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        user.set_password(new_password)
        user.save()

        return Response({"message": "Password changed successfully"})


class UsersSearch(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        q = self.request.query_params.get("q", "").strip()
        return (
            User.objects
            .exclude(id=self.request.user.id)
            .filter(
                Q(username__icontains=q) |
                Q(email__icontains=q) |
                Q(phone__icontains=q)
            )
            .distinct()
        )

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)

        friend_ids = set(
            Friendship.objects
            .filter(user=request.user)
            .values_list('friend_id', flat=True)
        )

        data = serializer.data
        for user in data:
            user['is_friend'] = user['id'] in friend_ids

        return Response(data)


class FriendshipToggle(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, friend_id):
        try:
            friend = User.objects.get(id=friend_id)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)

        if friend == request.user:
            return Response({"error": "Cannot add yourself"}, status=400)

        friendship = Friendship.objects.filter(user=request.user, friend=friend).first()

        if friendship:
            friendship.delete()
            return Response({"status": "removed", "is_friend": False})
        else:
            Friendship.objects.create(user=request.user, friend=friend)
            return Response({"status": "added", "is_friend": True})


class FriendsList(generics.ListAPIView):
    serializer_class = FriendshipSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Friendship.objects.filter(user=self.request.user)


class FriendsCount(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        count = Friendship.objects.filter(user=request.user).count()
        return Response({'friends_count': count})


class GoogleLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token = request.data.get('token')

        if not token:
            return Response({"error": "Token not provided"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            idinfo = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                settings.GOOGLE_CLIENT_ID
            )

            email = idinfo.get('email')
            name = idinfo.get('name')

            if not email:
                return Response(
                    {"error": "Google did not provide email"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            user = User.objects.filter(email=email).first()

            if not user:
                user = User.objects.create(
                    username=name,
                    email=email,
                )
                user.set_unusable_password()
                user.save()

            refresh = rest_framework_simplejwt.tokens.RefreshToken.for_user(user)

            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh)
            }, status=status.HTTP_200_OK)

        except ValueError:
            return Response(
                {"error": "Invalid Google token"},
                status=status.HTTP_400_BAD_REQUEST
            )
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Message, Chat
from django.contrib.auth import get_user_model

User = get_user_model()

@database_sync_to_async
def save_message(chat_id, user_id, text):
    chat = Chat.objects.get(id=chat_id)
    message = Message.objects.create(chat=chat, sender_id=user_id, message=text)
    return message
@database_sync_to_async
def get_other_participant_id(chat_id, current_user_id):
    chat = Chat.objects.get(id=chat_id)
    other_user = chat.participants.exclude(id=current_user_id).first()
    if other_user:
        return other_user.id
    return None

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        if self.scope['user'].is_anonymous:
            await self.close()
            return
        self.chat_id = self.scope['url_route']['kwargs']['chat_id']
        self.group_name = f'chat_{self.chat_id}'
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        history = await self.get_history(self.chat_id)
        await self.send(text_data=json.dumps({
            'type': 'history',
            'messages': history
        }))

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        user_id = self.scope['user'].id

        if data.get('action') == 'typing':
            is_typing = data.get('is_typing', False)

            await self.channel_layer.group_send(
                self.group_name,
                {
                    'type': 'chat_typing',
                    'user_id': user_id,
                    'is_typing': is_typing
                }
            )

            other_user_id = await get_other_participant_id(self.chat_id, user_id)
            if other_user_id:
                await self.channel_layer.group_send(
                    f"user_{other_user_id}_notifications",
                    {
                        'type': 'global_notification',
                        'notification_type': 'typing',
                        'chat_id': int(self.chat_id),
                        'sender_id': user_id,
                        'is_typing': is_typing
                    }
                )
            return

        message = data['message']
        msg_obj = await save_message(self.chat_id, user_id, message)

        await self.channel_layer.group_send(
            self.group_name,
            {
                'type': 'chat_message',
                'user_id': user_id,
                'message': message,
                'id': msg_obj.id,
                'timestamp': msg_obj.sent_at.isoformat()
            }
        )

        other_user_id = await get_other_participant_id(self.chat_id, user_id)

        if other_user_id:
            await self.channel_layer.group_send(
                f"user_{other_user_id}_notifications",
                {
                    'type': 'global_notification',
                    'notification_type': 'new_message',
                    'chat_id': int(self.chat_id),
                    'message': message,
                    'sender_id': user_id,
                    'timestamp': msg_obj.sent_at.isoformat(),
                    'id': msg_obj.id
                }
            )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': event['message'],
            'user_id': event['user_id'],
            'id': event.get('id'),
            'timestamp': event.get('timestamp')
        }))

    async def chat_typing(self, event):
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user_id': event['user_id'],
            'is_typing': event['is_typing']
        }))

    @database_sync_to_async
    def get_history(self, chat_id):
        messages = Message.objects.filter(chat_id=chat_id).order_by('id')[:50]
        return [
            {
                'id': msg.id,
                'user_id': msg.sender_id,
                'message': msg.message,
                'timestamp': msg.sent_at.isoformat()
            }
            for msg in messages
        ]

class GlobalNotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get('user')
        if self.user and self.user.is_authenticated:
            self.group_name = f"user_{self.user.id}_notifications"
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            await self.accept()
        else:
            await self.close()

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def global_notification(self, event):
        await self.send(text_data=json.dumps(event))
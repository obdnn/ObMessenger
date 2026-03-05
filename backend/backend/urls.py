from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from django.conf import settings
from django.conf.urls.static import static
from messenger.views import ChatListView, GetOrCreateChatView, UserSearchView,ChatDeleteView, MarkChatReadView

from api.views import (
    CustomTokenObtainPairView,
    CreateUserView,
    UserDelete,
    CurrentUser,
    UpdateUser,
    ChangePassword,
    UsersSearch,
    FriendsList,
    FriendshipToggle,
    FriendsCount, GoogleLoginView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/token/', CustomTokenObtainPairView.as_view(), name='get_token'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='refresh'),
    path('api-auth/', include('rest_framework.urls')),
    path('user/register/', CreateUserView.as_view(), name='register'),
    path('user/delete/', UserDelete.as_view(), name='delete_user'),
    path('user/current_user/', CurrentUser.as_view(), name='current_user'),
    path('user/update/', UpdateUser.as_view(), name='update_user'),
    path('user/change_password/', ChangePassword.as_view(), name='change_password'),
    path('users/', UsersSearch.as_view(), name='search'),
    path('friends/', FriendsList.as_view(), name='friends_list'),
    path('friends/toggle/<int:friend_id>/', FriendshipToggle.as_view(), name='friendship_toggle'),
    path('friends/count/', FriendsCount.as_view(), name="friends_count"),
    path('api/chats/', ChatListView.as_view(), name='chat-list'),
    path('api/chats/create/<int:target_user_id>/', GetOrCreateChatView.as_view(), name='chat-get-or-create'),
    path('api/users/search/', UserSearchView.as_view(), name='user-search'),
    path('api/chats/<int:chat_id>/delete/', ChatDeleteView.as_view(), name='chat-delete'),
    path('api/chats/<int:chat_id>/read/', MarkChatReadView.as_view(), name='chat-read'),
    path('api/auth/google/', GoogleLoginView.as_view(), name='google_login')
]+ static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers
from .models import User, Friendship
import re

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'password', 'email', 'phone', 'avatar']
        extra_kwargs = {'password': {'write_only': True}}

    def validate_phone(self, value):
        if not re.match(r'^\+?[\d\s\-\(\)]{7,20}$', value):
            raise serializers.ValidationError("Phone number error")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class FriendshipSerializer(serializers.ModelSerializer):
    friend = UserSerializer(read_only=True)

    class Meta:
        model = Friendship
        fields = ['id', 'friend', 'created_at']

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        login = attrs.get('username')

        user = User.objects.filter(email=login).first() or \
               User.objects.filter(phone=login).first()

        if user:
            attrs['username'] = user.username

        return super().validate(attrs)


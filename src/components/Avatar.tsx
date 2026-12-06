import React from 'react';
import { Avatar, AvatarFallbackText } from './ui/avatar';

interface UserAvatarProps {
  name?: string | null;
}

/** Inicial do nome do usuário. Decorativo: o nome aparece ao lado em texto. */
export default function UserAvatar({ name }: UserAvatarProps) {
  return (
    <Avatar className="h-24 w-24 bg-aisle-gray" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <AvatarFallbackText className="text-3xl text-paper-white">{name?.trim() || '?'}</AvatarFallbackText>
    </Avatar>
  );
}

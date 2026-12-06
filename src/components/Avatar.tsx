import React from 'react';
import { Avatar } from 'native-base';

interface UserAvatarProps {
  name?: string | null;
}

/** Inicial do nome do usuário. Decorativo: o nome aparece ao lado em texto. */
export default function UserAvatar({ name }: UserAvatarProps) {
  return (
    <Avatar size="2xl" bg="gray.700" alignSelf="center" _text={{ color: 'white' }} accessibilityElementsHidden>
      {name ? name.trim().charAt(0).toUpperCase() : '?'}
    </Avatar>
  );
}

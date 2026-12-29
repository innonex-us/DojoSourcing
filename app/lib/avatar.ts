export const MAX_AVATAR_BYTES = 4_500_000;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function isAvatarType(type: string) {
  return AVATAR_TYPES.includes(type);
}

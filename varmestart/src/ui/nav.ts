import { router } from 'expo-router';

/** Lukker en modal; hvis den er første skjerm (kaldstart fra varsel) går vi til Hjem. */
export function closeModal() {
  if (router.canDismiss()) router.dismiss();
  else router.replace('/');
}

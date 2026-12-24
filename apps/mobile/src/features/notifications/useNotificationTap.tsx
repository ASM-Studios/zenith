import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import type { RootStackParamList } from '../../navigation/routes.ts';
import { notificationTarget } from './notification-target.ts';

export function useNotificationTap(
  navigation: NavigationContainerRefWithCurrent<RootStackParamList>,
  navigationReady: boolean,
) {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!navigationReady || !response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }
    const screen = notificationTarget(response.notification.request.content.data);
    navigation.navigate('Tabs', { screen }, { pop: true });
    Notifications.clearLastNotificationResponse();
  }, [navigation, navigationReady, response]);
}

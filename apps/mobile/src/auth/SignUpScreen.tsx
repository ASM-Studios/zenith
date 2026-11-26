import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { PrimaryButton } from '../components/PrimaryButton.tsx';
import { Screen } from '../components/Screen.tsx';
import type { RootStackParamList } from '../navigation/routes.ts';
import { AuthForm } from './AuthForm.tsx';
import { useSession } from './SessionProvider.tsx';

export function SignUpScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'SignUp'>) {
  const { signUp } = useSession();
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <Screen caption="Open the link we mailed you, then sign in." title="Check your inbox">
        <PrimaryButton label="Go to sign in" onPress={() => navigation.replace('SignIn')} />
      </Screen>
    );
  }
  return (
    <AuthForm
      alternateLabel="I already have an account"
      onAlternate={() => navigation.replace('SignIn')}
      onSubmit={async (input) => {
        await signUp(input);
        setSent(true);
      }}
      submitLabel="Create account"
      withName
    />
  );
}

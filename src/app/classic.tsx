import { SafeAreaView } from 'react-native-safe-area-context';
import LifeGame from '../game/LifeGame';

// webview の中では env(safe-area-inset-*) が 0 になるので、外側で時計・ホームバーの分をよける。
export default function Classic() {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: '#fbf6ee' }}>
      <LifeGame dom={{ style: { flex: 1 }, scrollEnabled: false, bounces: false, mediaPlaybackRequiresUserAction: false }} />
    </SafeAreaView>
  );
}

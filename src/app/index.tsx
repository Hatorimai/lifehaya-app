import { View } from 'react-native';
import LifeGame from '../game/LifeGame';

export default function Home() {
  return (
    <View style={{ flex: 1, backgroundColor: '#fbf6ee' }}>
      <LifeGame dom={{ style: { flex: 1 }, scrollEnabled: false, bounces: false, mediaPlaybackRequiresUserAction: false }} />
    </View>
  );
}

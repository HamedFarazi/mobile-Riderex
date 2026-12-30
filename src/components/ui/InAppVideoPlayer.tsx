import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';

interface InAppVideoPlayerProps {
  uri: string;
  autoPlay?: boolean;
  loop?: boolean;
  height?: number;
}

/**
 * Plays video natively inside the app using expo-video with native controls and fullscreen.
 */
export function InAppVideoPlayer({
  uri,
  autoPlay = true,
  loop = false,
  height = 240,
}: InAppVideoPlayerProps) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = loop;
    if (autoPlay) {
      instance.play();
    }
  });

  return (
    <View style={[styles.container, { height }]}>
      <VideoView
        style={styles.video}
        player={player}
        nativeControls
        contentFit="contain"
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#050608',
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
});

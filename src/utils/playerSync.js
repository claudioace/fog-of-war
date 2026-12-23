const CHANNEL_NAME = 'fog-of-war-sync';

export function createSyncChannel(onMessage) {
  if (typeof BroadcastChannel === 'undefined') return null;
  const channel = new BroadcastChannel(CHANNEL_NAME);
  if (onMessage) {
    channel.onmessage = (event) => onMessage(event.data);
  }
  return channel;
}

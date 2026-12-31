import { appController } from '../controllers/appController';
import { TOOL_METADATA } from './toolMetadata';

export const TOOL_REGISTRY = [
  { ...TOOL_METADATA.pan, requiresMap: true, action: () => appController.togglePanTool() },
  { ...TOOL_METADATA.eraser, requiresMap: true, action: () => appController.toggleEraserTool() },
  { ...TOOL_METADATA.brush, requiresMap: true, action: () => appController.toggleBrushTool() },
  { ...TOOL_METADATA.zoom, requiresMap: true, action: () => appController.toggleZoomTool() },
  { ...TOOL_METADATA.ping, action: () => appController.triggerPing() },
  { ...TOOL_METADATA.saveSession, action: () => appController.saveSession() },
  { ...TOOL_METADATA.fogSettings, action: () => appController.toggleFogSettingsModal() },
  { ...TOOL_METADATA.pingSettings, action: () => appController.togglePingSettingsModal() },
  { ...TOOL_METADATA.playerScreen, action: () => appController.togglePlayerWindow() },
  { ...TOOL_METADATA.flipPlayer, action: () => appController.togglePlayerFlipped() },
  { ...TOOL_METADATA.rotateToolbar, action: () => appController.rotateToolbar() },
  { ...TOOL_METADATA.flipToolbarSide, action: () => appController.flipToolbarSide() },
  { ...TOOL_METADATA.resetFog, requiresMap: true, action: () => appController.resetFog() },
  { ...TOOL_METADATA.hotkeys, action: () => appController.toggleHotkeysModal() },
];

export const TOOL_MAP = Object.fromEntries(
  TOOL_REGISTRY.map((tool) => [tool.id, tool])
);

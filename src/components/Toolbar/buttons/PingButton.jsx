import { appController } from '../../../controllers/appController';
import ToolbarButton from './ToolbarButton';

export default function PingButton() {
  return <ToolbarButton toolId="ping" onClick={appController.triggerPing} />;
}

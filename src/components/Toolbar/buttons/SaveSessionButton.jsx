import { appController } from '../../../controllers/appController';
import ToolbarButton from './ToolbarButton';

export default function SaveSessionButton() {
  return (
    <ToolbarButton toolId="saveSession" onClick={appController.saveSession} />
  );
}

import { connection } from '@/store';
import { CONNECTION_STATUS_LABEL } from '../constants/text';
import { classNames } from '../utils/classNames';
import './ConnectionNotice.css';

export function ConnectionNotice() {
  const { status, message } = connection.value;
  const failed = status === 'failed';
  const text =
    message || (status === 'connecting' || failed ? CONNECTION_STATUS_LABEL[status] : '');
  return (
    <p
      class={classNames(
        'connection-notice',
        status === 'connecting' && 'connection-notice-busy',
        (failed || (message && status !== 'connecting')) && 'connection-notice-error',
      )}
      role="status"
    >
      {text}
    </p>
  );
}

import { useState } from 'react';
import toast from 'react-hot-toast';
import { describeAuthError } from '../lib/authApi.js';

// Sends an email again and says honestly whether that worked.
export function useResend(send, sentMessage) {
  const [isSending, setIsSending] = useState(false);

  async function resend(...args) {
    setIsSending(true);
    try {
      const result = await send(...args);
      toast.success(sentMessage);
      return result;
    } catch (error) {
      toast.error(describeAuthError(error));
      return null;
    } finally {
      setIsSending(false);
    }
  }

  return { resend, isSending };
}

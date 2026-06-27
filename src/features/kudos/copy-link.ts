/**
 * Clipboard utility for sharing a kudo link.
 *
 * Native clipboard is isolated here so the underlying implementation
 * can be swapped in one place without touching callers.
 *
 * NOTE: @react-native-clipboard/clipboard is a native module.
 *       After adding it, run `cd ios && pod install` before running on device/simulator.
 */
import Clipboard from '@react-native-clipboard/clipboard';

const KUDOS_BASE_URL = 'https://kudos.sun-asterisk.com/kudos';

/**
 * Writes the shareable URL for a kudo to the system clipboard.
 *
 * @param kudoId - The kudo's UUID from the database.
 * @throws Does not throw; clipboard errors are silently ignored so the
 *         caller can always show "link copied" feedback optimistically.
 */
export async function copyKudoLink(kudoId: string): Promise<void> {
  const url = `${KUDOS_BASE_URL}/${kudoId}`;
  try {
    Clipboard.setString(url);
  } catch {
    // Clipboard unavailable on some simulators — ignore silently.
  }
}

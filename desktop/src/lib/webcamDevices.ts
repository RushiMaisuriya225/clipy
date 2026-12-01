import type { WebcamDeviceDto } from "./bridge";

export function preferredWebcamDeviceId(
  devices: WebcamDeviceDto[],
  currentDeviceId: string | null,
): string | null {
  if (currentDeviceId && devices.some((device) => device.id === currentDeviceId)) {
    return currentDeviceId;
  }
  // Skip OBS's own virtual camera but keep real cameras whose name starts with
  // obs, such as OBSBOT webcams, so match obs as a whole word.
  return devices.find((device) => !/\bobs\b/i.test(device.name))?.id ?? devices[0]?.id ?? null;
}

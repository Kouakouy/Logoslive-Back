export class JitsiService {
  private static readonly JITSI_DOMAIN = 'meet.jit.si';

  public static generateRoomUrl(roomId: string): string {
    // Generates a unique Jitsi room URL based on our domain room ID
    return `https://${this.JITSI_DOMAIN}/LogosLive_${roomId}`;
  }
}

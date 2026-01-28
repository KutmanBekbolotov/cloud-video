export class S3Path {
  static raw(orgId: string, date: Date, videoId: string) {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `raw/${orgId}/${y}/${m}/${d}/${videoId}/source.avi`;
  }

  static processed(orgId: string, date: Date, videoId: string) {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `processed/${orgId}/${y}/${m}/${d}/${videoId}/view.mp4`;
  }

  static thumb(orgId: string, date: Date, videoId: string) {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `thumbs/${orgId}/${y}/${m}/${d}/${videoId}/thumb.jpg`;
  }

  static tmpPart(orgId: string, videoId: string, uploadId: string, partNumber: number) {
    return `tmp/${orgId}/${videoId}/${uploadId}/parts/${partNumber}`;
  }

  static tmpPrefix(orgId: string, videoId: string, uploadId: string) {
    return `tmp/${orgId}/${videoId}/${uploadId}/parts/`;
  }
}

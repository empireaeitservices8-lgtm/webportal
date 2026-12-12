import { apiClient } from "@/lib/apiClient";
import type { CredentialDocument } from "@/types";

export const verificationService = {
  async listMyCredentials(): Promise<{ credentials: CredentialDocument[] }> {
    const { data } = await apiClient.get("/credentials/");
    return data;
  },

  async uploadCredential(formData: FormData): Promise<{ credential: CredentialDocument }> {
    const { data } = await apiClient.post("/credentials/", formData);
    return data;
  },

  async deleteCredential(id: string) {
    const { data } = await apiClient.delete(`/credentials/?id=${id}`);
    return data;
  },

  async uploadFile(file: File, folder: string): Promise<{
    fileUrl: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const { data } = await apiClient.post("/upload/", fd);
    return data;
  },
};


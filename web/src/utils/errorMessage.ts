import { AxiosError } from "axios"

export const getErrorMessage = (error: unknown) => {
  if (error instanceof AxiosError) {
    return error?.response?.data?.errors?.[0]?.message || error?.response?.data?.message
  }

  return 'Terjadi kesalahan. Silakan coba kembali.'
}
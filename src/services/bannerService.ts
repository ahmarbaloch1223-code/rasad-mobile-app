import { apiRequest } from '@/services/apiClient';

export interface AppBanner {
  id: string;
  title: string;
  imageUrl: string;
  placement?: string;
}

interface BackendBanner {
  _id: string;
  title: string;
  imageUrl: string;
  placement?: string;
}

export const bannerService = {
  async list(placement?: string): Promise<AppBanner[]> {
    const query = placement ? `?placement=${encodeURIComponent(placement)}` : '';
    const banners = await apiRequest<BackendBanner[]>(`/app/banners${query}`);
    return banners.map((banner) => ({
      id: banner._id,
      title: banner.title,
      imageUrl: banner.imageUrl,
      ...(banner.placement ? { placement: banner.placement } : {}),
    }));
  },
};

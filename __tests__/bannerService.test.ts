import { apiRequest } from '@/services/apiClient';
import { bannerService } from '@/services/bannerService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('Banner service', () => {
  beforeEach(() => request.mockReset());

  it('maps active home banners from the public endpoint', async () => {
    request.mockResolvedValue([
      {
        _id: 'banner-1',
        title: 'Seasonal essentials',
        imageUrl: 'https://cdn.example.test/banner.jpg',
        placement: 'HOME',
      },
    ]);

    await expect(bannerService.list('HOME')).resolves.toEqual([
      {
        id: 'banner-1',
        title: 'Seasonal essentials',
        imageUrl: 'https://cdn.example.test/banner.jpg',
        placement: 'HOME',
      },
    ]);
    expect(request).toHaveBeenCalledWith('/app/banners?placement=HOME');
  });

  it('loads all placements and propagates API errors', async () => {
    request.mockResolvedValueOnce([]);
    await expect(bannerService.list()).resolves.toEqual([]);
    expect(request).toHaveBeenCalledWith('/app/banners');

    request.mockRejectedValueOnce(new Error('Network unavailable'));
    await expect(bannerService.list('HOME')).rejects.toThrow('Network unavailable');
  });
});

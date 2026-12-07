import { addressService } from '@/services/addressService';
import { apiRequest } from '@/services/apiClient';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('Address service', () => {
  beforeEach(() => request.mockReset());

  it('maps saved addresses from the customer API', async () => {
    request.mockResolvedValue([
      {
        _id: 'address-1',
        label: 'Shop',
        name: 'Shop Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
        isDefault: true,
      },
    ]);

    await expect(addressService.list()).resolves.toEqual([
      {
        id: 'address-1',
        label: 'Shop',
        name: 'Shop Owner',
        phone: '+923001234567',
        line: 'Shop 1, Main Road',
        city: 'Lahore',
        isDefault: true,
      },
    ]);
  });

  it('creates, updates, and deletes addresses through customer endpoints', async () => {
    const input = {
      label: 'Shop',
      name: 'Shop Owner',
      phone: '+923001234567',
      line: 'Shop 1, Main Road',
      city: 'Lahore',
      isDefault: true,
    };
    const expectedBody = {
      label: 'Shop',
      name: 'Shop Owner',
      phone: '+923001234567',
      line1: 'Shop 1, Main Road',
      city: 'Lahore',
      isDefault: true,
    };
    const response = {
      _id: 'address/1',
      ...expectedBody,
    };

    request.mockResolvedValueOnce(response);
    await expect(addressService.create(input)).resolves.toMatchObject({
      id: 'address/1',
      line: 'Shop 1, Main Road',
    });
    expect(request).toHaveBeenCalledWith('/app/addresses', {
      method: 'POST',
      body: JSON.stringify(expectedBody),
    });

    request.mockResolvedValueOnce(response);
    await addressService.update('address/1', input);
    expect(request).toHaveBeenCalledWith('/app/addresses/address%2F1', {
      method: 'PATCH',
      body: JSON.stringify(expectedBody),
    });

    request.mockResolvedValueOnce({ deleted: true });
    await addressService.remove('address/1');
    expect(request).toHaveBeenCalledWith('/app/addresses/address%2F1', {
      method: 'DELETE',
    });
  });
});

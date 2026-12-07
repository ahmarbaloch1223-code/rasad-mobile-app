import { apiRequest } from '@/services/apiClient';
import type { Address } from '@/types/models';

interface BackendAddress {
  _id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  isDefault: boolean;
}

export type AddressInput = Omit<Address, 'id'> & { line: string };

function mapAddress(address: BackendAddress): Address {
  return {
    id: address._id,
    label: address.label,
    name: address.name,
    phone: address.phone,
    line: address.line1,
    city: address.city,
    isDefault: address.isDefault,
  };
}

function toBackendAddress(address: AddressInput) {
  return {
    label: address.label.trim(),
    name: address.name.trim(),
    phone: address.phone.trim(),
    line1: address.line.trim(),
    city: address.city.trim(),
    isDefault: Boolean(address.isDefault),
  };
}

export const addressService = {
  async list(): Promise<Address[]> {
    const addresses = await apiRequest<BackendAddress[]>('/app/addresses');
    return addresses.map(mapAddress);
  },

  async create(input: AddressInput): Promise<Address> {
    const address = await apiRequest<BackendAddress>('/app/addresses', {
      method: 'POST',
      body: JSON.stringify(toBackendAddress(input)),
    });
    return mapAddress(address);
  },

  async update(id: string, input: AddressInput): Promise<Address> {
    const address = await apiRequest<BackendAddress>(
      `/app/addresses/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(toBackendAddress(input)),
      },
    );
    return mapAddress(address);
  },

  async remove(id: string): Promise<void> {
    await apiRequest(`/app/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};

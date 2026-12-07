import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import BanquetMenuCard from './BanquetMenuCard';
import type { BanquetMenuItem } from '@/types';

const withImage: BanquetMenuItem = {
  id: 'japchae',
  name: '잡채',
  portion: '30인분',
  price: '25,000원',
  imageSrc: '/images/banquet/japchae.jpg',
};

const withoutImage: BanquetMenuItem = {
  id: 'kimchi-jjigae',
  name: '김치찌개',
  portion: '1인분',
  price: '5,000원',
};

describe('BanquetMenuCard', () => {
  it('renders the photo when imageSrc is provided', () => {
    render(<BanquetMenuCard item={withImage} />);
    const img = screen.getByAltText('잡채 사진');
    expect(img).toBeInTheDocument();
  });

  it('renders fallback placeholder when imageSrc is missing', () => {
    render(<BanquetMenuCard item={withoutImage} />);
    expect(screen.getByText('사진 준비중')).toBeInTheDocument();
    expect(screen.queryByAltText('김치찌개 사진')).not.toBeInTheDocument();
  });

  it('shows the price by default', () => {
    render(<BanquetMenuCard item={withImage} />);
    expect(screen.getByText('25,000원')).toBeInTheDocument();
  });

  it('hides the price when showPrice is false but keeps the portion', () => {
    render(<BanquetMenuCard item={withImage} showPrice={false} />);
    expect(screen.queryByText('25,000원')).not.toBeInTheDocument();
    expect(screen.getByText('30인분')).toBeInTheDocument();
  });

  it('renders only the name when there is no portion and the price is hidden', () => {
    render(<BanquetMenuCard item={{ id: 'japchae', name: '잡채', price: '25,000원' }} showPrice={false} />);
    expect(screen.getByRole('heading', { name: '잡채' })).toBeInTheDocument();
    expect(screen.queryByText('25,000원')).not.toBeInTheDocument();
  });
});

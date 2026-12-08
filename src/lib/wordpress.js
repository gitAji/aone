const WORDPRESS_API_URL = 'https://blog.aone.no/wp-json/wp/v2';

// Use proxy in browser to avoid SSL/CORS issues
function getApiUrl(endpoint, params = '') {
  if (typeof window !== 'undefined') {
    // Client-side: use proxy
    return `/api/wp-proxy?endpoint=${endpoint}${params ? '&' + params : ''}`;
  }
  // Server-side: direct call
  return `${WORDPRESS_API_URL}/${endpoint}${params ? '?' + params : ''}`;
}

// Placeholder for fetching menu items
export async function fetchMenuItems() {
  // Implement logic to fetch menu items from WordPress (e.g., custom post type or ACF fields)
  console.log('Fetching menu items...');
  return [];
}

// Placeholder for fetching homepage sliders
export async function fetchHomepageSliders() {
  // Implement logic to fetch homepage slider data
  console.log('Fetching homepage sliders...');
  return [];
}

// Placeholder for fetching gift cards
export async function fetchGiftCards() {
  // Implement logic to fetch gift card products from WooCommerce
  console.log('Fetching gift cards...');
  return [];
}

// Placeholder for handling table bookings
export async function handleTableBooking(bookingData) {
  // Implement logic to submit table booking data to a WordPress booking plugin API
  console.log('Handling table booking:', bookingData);
  return { success: true, message: 'Booking received' };
}

// Fetch homepage popup content
export async function fetchPopupContent() {
  try {
    const url = getApiUrl('posts', 'slug=homepage-popup&_embed=true');
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const data = await response.json();

    return data.length > 0 ? data[0] : null;
  } catch (error) {
    console.error('Error fetching popup content:', error);
    return null;
  }
}

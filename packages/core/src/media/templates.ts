import type { BrandConfig } from './types.js';

interface SatoriNode {
  type: string;
  props: {
    style?: Record<string, unknown>;
    children?: (SatoriNode | string)[];
    [key: string]: unknown;
  };
}

function getColors(brand?: BrandConfig) {
  return {
    primary: brand?.colors?.primary || '#1a1a2e',
    secondary: brand?.colors?.secondary || '#16213e',
    accent: brand?.colors?.accent || '#e94560',
    text: brand?.colors?.text || '#ffffff',
    background: brand?.colors?.background || '#f5f5f5',
  };
}

export function blogCardTemplate(title: string, brandName: string, brand?: BrandConfig): SatoriNode {
  const c = getColors(brand);
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        width: '100%',
        height: '100%',
        background: `linear-gradient(135deg, ${c.primary}, ${c.secondary})`,
        padding: '60px',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              width: '80px',
              height: '6px',
              background: c.accent,
              marginBottom: '24px',
              borderRadius: '3px',
            },
            children: [],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '42px',
              fontWeight: 700,
              color: c.text,
              lineHeight: 1.2,
              marginBottom: '24px',
            },
            children: [title],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '20px',
              color: c.accent,
              fontWeight: 600,
            },
            children: [brandName],
          },
        },
      ],
    },
  };
}

export function linkedInCardTemplate(quote: string, brandName: string, brand?: BrandConfig): SatoriNode {
  const c = getColors(brand);
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        background: c.background,
        padding: '60px',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              width: '6px',
              height: '60px',
              background: c.accent,
              marginBottom: '24px',
              borderRadius: '3px',
            },
            children: [],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '36px',
              fontWeight: 700,
              color: c.primary,
              lineHeight: 1.3,
              marginBottom: '32px',
            },
            children: [quote],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '18px',
              color: c.secondary,
              fontWeight: 600,
            },
            children: [brandName],
          },
        },
      ],
    },
  };
}

export function twitterCardTemplate(text: string, brandName: string, brand?: BrandConfig): SatoriNode {
  const c = getColors(brand);
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        background: c.primary,
        padding: '60px',
        textAlign: 'center',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '40px',
              fontWeight: 700,
              color: c.text,
              lineHeight: 1.2,
              marginBottom: '24px',
              textAlign: 'center',
            },
            children: [text],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              width: '60px',
              height: '4px',
              background: c.accent,
              marginBottom: '16px',
              borderRadius: '2px',
            },
            children: [],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '16px',
              color: c.accent,
              fontWeight: 600,
            },
            children: [brandName],
          },
        },
      ],
    },
  };
}

export function instagramCardTemplate(hook: string, brandName: string, brand?: BrandConfig): SatoriNode {
  const c = getColors(brand);
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        background: `linear-gradient(180deg, ${c.primary}, ${c.secondary})`,
        padding: '80px',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '48px',
              fontWeight: 700,
              color: c.text,
              lineHeight: 1.2,
              textAlign: 'center',
              marginBottom: '40px',
            },
            children: [hook],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              width: '80px',
              height: '4px',
              background: c.accent,
              marginBottom: '20px',
              borderRadius: '2px',
            },
            children: [],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '20px',
              color: c.accent,
              fontWeight: 600,
            },
            children: [brandName],
          },
        },
      ],
    },
  };
}

export function emailBannerTemplate(subject: string, brandName: string, brand?: BrandConfig): SatoriNode {
  const c = getColors(brand);
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        background: c.primary,
        padding: '30px 40px',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '24px',
              fontWeight: 700,
              color: c.text,
            },
            children: [subject],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '14px',
              color: c.accent,
              fontWeight: 600,
            },
            children: [brandName],
          },
        },
      ],
    },
  };
}

export function ogCardTemplate(title: string, brandName: string, brand?: BrandConfig): SatoriNode {
  const c = getColors(brand);
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        background: c.background,
        padding: '60px',
        borderBottom: `6px solid ${c.accent}`,
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '20px',
              color: c.accent,
              fontWeight: 600,
              marginBottom: '16px',
            },
            children: [brandName],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '44px',
              fontWeight: 700,
              color: c.primary,
              lineHeight: 1.2,
            },
            children: [title],
          },
        },
      ],
    },
  };
}

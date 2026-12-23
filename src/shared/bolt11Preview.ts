import type { Language } from '../data/content';

export type Bolt11Network =
  | 'testnet'
  | 'signet'
  | 'regtest'
  | 'mainnet'
  | 'unknown';

export interface Bolt11Preview {
  network: Bolt11Network;
  networkLabel: Record<Language, string>;
  amountSats: number | null;
  isMainnet: boolean;
  isSimulated: boolean;
}

/**
 * Pure, zero-dependency BOLT11 Human-Readable Part (HRP) decoder.
 * Extracts the network prefix and exact satoshi amount so learners can
 * inspect what an invoice encodes before sharing or paying it.
 */
export function decodeBolt11Preview(paymentRequest: string): Bolt11Preview {
  const clean = (paymentRequest || '').trim().toLowerCase();
  const sepIndex = clean.lastIndexOf('1');
  const hrp = sepIndex > 0 ? clean.slice(0, sepIndex) : clean;
  const isSimulated = clean.includes('sim') || clean.startsWith('lntb') && clean.includes('pmarche');

  let network: Bolt11Network = 'unknown';
  let rest = '';

  if (hrp.startsWith('lnbcrt')) {
    network = 'regtest';
    rest = hrp.slice(6);
  } else if (hrp.startsWith('lntbs')) {
    network = 'signet';
    rest = hrp.slice(5);
  } else if (hrp.startsWith('lntb')) {
    network = 'testnet';
    rest = hrp.slice(4);
  } else if (hrp.startsWith('lnbc')) {
    network = 'mainnet';
    rest = hrp.slice(4);
  }

  let amountSats: number | null = null;
  const amountMatch = rest.match(/^(\d+)([munp]?)$/);
  if (amountMatch) {
    const value = Number(amountMatch[1]);
    const multiplier = amountMatch[2];
    if (Number.isFinite(value) && value > 0) {
      // 1 BTC = 100,000,000 sats
      if (multiplier === '') amountSats = Math.round(value * 100_000_000);
      else if (multiplier === 'm') amountSats = Math.round(value * 100_000);
      else if (multiplier === 'u') amountSats = Math.round(value * 100);
      else if (multiplier === 'n') amountSats = Math.round(value * 0.1);
      else if (multiplier === 'p') amountSats = Math.round(value * 0.0001);
    }
  }

  const labels: Record<Bolt11Network, Record<Language, string>> = {
    testnet: {
      fr: isSimulated
        ? 'Testnet simulé (lntb · Pratique)'
        : 'Testnet Bitcoin (lntb)',
      en: isSimulated
        ? 'Simulated Testnet (lntb · Practice)'
        : 'Bitcoin Testnet (lntb)',
    },
    signet: {
      fr: 'Signet / Mutinynet (lntbs)',
      en: 'Signet / Mutinynet (lntbs)',
    },
    regtest: {
      fr: 'Regtest local (lnbcrt)',
      en: 'Local Regtest (lnbcrt)',
    },
    mainnet: {
      fr: 'MAINNET (lnbc · Argent réel !)',
      en: 'MAINNET (lnbc · Real money!)',
    },
    unknown: {
      fr: 'Préfixe inconnu',
      en: 'Unknown prefix',
    },
  };

  return {
    network,
    networkLabel: labels[network],
    amountSats,
    isMainnet: network === 'mainnet',
    isSimulated,
  };
}

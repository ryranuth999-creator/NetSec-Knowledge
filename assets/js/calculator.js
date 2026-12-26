/* ==========================================================================
   NetSec Knowledge — Pure Vanilla JS IPv4 Subnet & VLSM Calculator
   ========================================================================== */

(function () {
  'use strict';

  function parseIpv4(ipStr) {
    const parts = String(ipStr || '').trim().split('.');
    if (parts.length !== 4) return null;
    const nums = parts.map((p) => {
      if (!/^\d{1,3}$/.test(p)) return NaN;
      const n = Number(p);
      return n >= 0 && n <= 255 ? n : NaN;
    });
    if (nums.some(Number.isNaN)) return null;
    return ((nums[0] << 24) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
  }

  function intToIpv4(num) {
    return [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255
    ].join('.');
  }

  function intToBinary(num) {
    return (num >>> 0).toString(2).padStart(32, '0');
  }

  function classifyIpv4(num) {
    const o1 = (num >>> 24) & 255;
    const o2 = (num >>> 16) & 255;
    let cls = 'A';
    if (o1 >= 128 && o1 <= 191) cls = 'B';
    else if (o1 >= 192 && o1 <= 223) cls = 'C';
    else if (o1 >= 224 && o1 <= 239) cls = 'D (Multicast)';
    else if (o1 >= 240) cls = 'E (Reserved)';

    let scope = 'Public';
    if (o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168)) {
      scope = 'Private (RFC 1918)';
    } else if (o1 === 127) {
      scope = 'Loopback';
    } else if (o1 === 169 && o2 === 254) {
      scope = 'Link-Local (APIPA)';
    } else if (o1 === 100 && o2 >= 64 && o2 <= 127) {
      scope = 'CGNAT (RFC 6598)';
    }
    return `Class ${cls} · ${scope}`;
  }

  function calculateSubnet(ipStr, prefixInput) {
    const ipInt = parseIpv4(ipStr);
    const prefix = Number(prefixInput);
    if (ipInt === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
      return { error: true };
    }

    const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const wildcardInt = (~maskInt) >>> 0;
    const networkInt = (ipInt & maskInt) >>> 0;
    const broadcastInt = (networkInt | wildcardInt) >>> 0;
    const totalHosts = Math.pow(2, 32 - prefix);

    let usableHosts = Math.max(0, totalHosts - 2);
    let range = 'N/A';
    if (prefix === 32) {
      usableHosts = 1;
      range = `${intToIpv4(networkInt)} (single host)`;
    } else if (prefix === 31) {
      usableHosts = 2;
      range = `${intToIpv4(networkInt)} – ${intToIpv4(broadcastInt)} (RFC 3021 P2P)`;
    } else if (totalHosts > 2) {
      range = `${intToIpv4((networkInt + 1) >>> 0)} – ${intToIpv4((broadcastInt - 1) >>> 0)}`;
    }

    return {
      error: false,
      ip: intToIpv4(ipInt),
      prefix,
      network: `${intToIpv4(networkInt)}/${prefix}`,
      broadcast: intToIpv4(broadcastInt),
      mask: intToIpv4(maskInt),
      wildcard: intToIpv4(wildcardInt),
      range,
      usableHosts: usableHosts.toLocaleString('en-US'),
      totalHosts: totalHosts.toLocaleString('en-US'),
      classification: classifyIpv4(networkInt),
      binaryIp: intToBinary(ipInt),
      binaryMask: intToBinary(maskInt),
      binaryNetwork: intToBinary(networkInt)
    };
  }

  function formatBinaryHtml(binStr, prefix) {
    const octets = [];
    for (let i = 0; i < 32; i++) {
      const bit = binStr[i];
      const cls = i < prefix ? 'bit-net' : 'bit-host';
      octets.push(`<span class="${cls}">${bit}</span>`);
      if ((i + 1) % 8 === 0 && i < 31) octets.push('.');
    }
    return octets.join('');
  }

  function allocateVlsm(baseCidr, hostCountsStr) {
    const match = String(baseCidr || '').trim().match(/^([^/]+)\/(\d{1,2})$/);
    if (!match) return { error: 'Enter a valid base CIDR block, e.g., 192.168.10.0/24' };

    const baseIp = parseIpv4(match[1]);
    const basePrefix = Number(match[2]);
    if (baseIp === null || basePrefix < 8 || basePrefix > 30) {
      return { error: 'Base CIDR must be a valid IPv4 address with prefix /8 to /30.' };
    }

    const baseMask = (0xffffffff << (32 - basePrefix)) >>> 0;
    const baseNetwork = (baseIp & baseMask) >>> 0;
    const baseEnd = (baseNetwork | ((~baseMask) >>> 0)) >>> 0;

    const requested = String(hostCountsStr || '')
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0)
      .sort((a, b) => b - a);

    if (!requested.length) {
      return { error: 'Enter one or more positive host counts separated by commas (e.g., 50, 25, 10, 2).' };
    }

    let cursor = baseNetwork;
    const allocations = [];

    for (let idx = 0; idx < requested.length; idx++) {
      const need = requested[idx];
      const hostBits = Math.ceil(Math.log2(need + 2));
      const prefix = 32 - hostBits;
      const size = Math.pow(2, hostBits);
      const aligned = Math.ceil(cursor / size) * size;
      const end = aligned + size - 1;
      if (end > baseEnd || prefix < basePrefix) {
        return { error: `Not enough address space in ${intToIpv4(baseNetwork)}/${basePrefix} for ${need} hosts.` };
      }
      const mask = (0xffffffff << hostBits) >>> 0;
      allocations.push({
        label: `Subnet ${idx + 1}`,
        needed: need,
        cidr: `${intToIpv4(aligned >>> 0)}/${prefix}`,
        mask: intToIpv4(mask),
        firstHost: intToIpv4((aligned + 1) >>> 0),
        lastHost: intToIpv4((end - 1) >>> 0),
        broadcast: intToIpv4(end >>> 0),
        usable: size - 2
      });
      cursor = end + 1;
    }

    return { error: null, allocations };
  }

  window.NETSEC_CALC = {
    calculateSubnet,
    formatBinaryHtml,
    allocateVlsm
  };
})();

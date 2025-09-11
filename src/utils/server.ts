import { storage } from ".";

async function isInternalNetwork(internalUrl: string) {
  try {
    // 尝试访问内网地址的一个轻量级接口或资源
    const start = Date.now();
    await fetch(`${internalUrl}/ping`, { method: 'HEAD' });
    const duration = Date.now() - start;

    // 如果响应时间短于阈值（如 1000ms），则认为在内网
    return duration < 1000;
  } catch (e) {
    return false;
  }
}

interface NetworkConfig {
  internalUrl: string;
  externalUrl: string;
}

export async function getServiceUrl() {
  const config: NetworkConfig = getNetworkConfig();
  if (!config) throw new Error('未配置网络地址');

  const isInternal = await isInternalNetwork(config.internalUrl);
  const url = isInternal ? config.internalUrl : config.externalUrl;
  console.log(`当前网络环境：${isInternal ? '内网' : '外网'}`, url);
  return url;
}

export function setNetworkConfig(internalUrl: string, externalUrl: string) {
  storage.set('networkConfig', { internalUrl, externalUrl });
}

export function clearNetworkConfig() {
  storage.remove('networkConfig');
}

export function getNetworkConfig() : NetworkConfig {
  return storage.get('networkConfig') || {
    internalUrl: 'http://localhost:3000/api',
    externalUrl: 'https://billreco.176866.xyz/api'
  };
}
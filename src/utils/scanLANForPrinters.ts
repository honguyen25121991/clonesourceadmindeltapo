import { NetworkInfo } from 'react-native-network-info';
// import Ping from 'react-native-ping';
import TcpSocket from 'react-native-tcp-socket';

const PRINTER_PORTS = [9100]; // Raw printing, IPP, LPD

// Hàm kiểm tra port TCP
const checkPortOpen = (ip: any, port: any) => {

    return new Promise((resolve) => {
        const client = TcpSocket.createConnection(
            { host: ip, port, timeout: 100 },
            () => {
                client.destroy();
                resolve(true);
            }
        );

        client.on('error', () => {
            client.destroy();
            resolve(false);
        });

        client.on('timeout', () => {
            client.destroy();
            resolve(false);
        });
    });
};

// Hàm kiểm tra 1 IP có phải máy in không
const isPrinter = async (ip: any) => {
    for (let port of PRINTER_PORTS) {
        if (await checkPortOpen(ip, port)) {
            return true;
        }
    }
    return false;
};

// Hàm quét toàn bộ LAN
export const scanLANForPrinters:any = async (onPrinterFound: (ip?: string) => void) => {
  try {
    const gatewayIP = await NetworkInfo.getGatewayIPAddress();
    // const gatewayIP = '192.168.1.1';
    if (!gatewayIP) {
      return;
    }
    const subnetBase = gatewayIP.split('.').slice(0, 3).join('.');

    const concurrency = 127;
    const ipsToScan = [];
    for (let i = 1; i <= 254; i++) {
      ipsToScan.push(`${subnetBase}.${i}`);
    }

    for (let i = 0; i < ipsToScan.length; i += concurrency) {
      const batch = ipsToScan.slice(i, i + concurrency);
      await Promise.all(
        batch.map(async (ip) => {
          try {
            // await Ping.start(ip, { timeout: 300 });
            if (await isPrinter(ip)) {
              onPrinterFound(ip);  // Gọi callback cập nhật ngay
            }
          } catch {
            // Bỏ qua lỗi
          }
        })
      );
    }
  } catch (error) {
    console.error('Lỗi khi quét LAN:', error);
  }
};




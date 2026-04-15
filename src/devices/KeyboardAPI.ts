import { HidDeivce } from "./WebHid";

type CommandQueueArgs = ['send' | 'get' | 'send_report', Array<number>] | (() => Promise<void>);
type CommandQueueEntry = {
  res: (val?: any) => void;
  rej: (error?: any) => void;
  args: CommandQueueArgs;
};
type CommandQueue = Array<CommandQueueEntry>;
const cache: { [addr: string]: { hid: any } } = {};
const globalCommandQueue: {
  [address: string]: { isFlushing: boolean; commandQueue: CommandQueue };
} = {};

export const shiftTo16Bit = ([lo, hi]: [number, number]): number =>
  (hi << 8) | lo;

export const shiftFrom16Bit = (value: number): [number, number] => [
  value & 255,
  value >> 8
];
const initAndConnectDevice = (address: string) => {
  return new HidDeivce(address);
};

export class KeyboardAPI {
  address: string;
  test: boolean = false;
  constructor(address: string) {
    this.address = address;
    if (address == "demo") {
      this.test = true;
      cache[address] = {hid: new HidDeivce(address)}
    } else {
      if (!cache[address]) {
        const device = initAndConnectDevice(address);
        cache[address] = { hid: device };
      }
    }
  }

  getProductId() {
    return this.getHID().productId;
  }

  getConnectMode() {
    const hid = this.getHID();
    if (!hid) return "USB";

    // 检查是否是 HidDeivce 实例，并获取内部的 _hidDevice
    let webHidDevice = hid;
    if (hid instanceof HidDeivce) {
      webHidDevice = hid._hidDevice;
    }

    if (!webHidDevice) return "USB";

    const productId = webHidDevice.productId;
    const vendorId = webHidDevice.vendorId;

    // 获取底层的 HIDDevice
    const device = webHidDevice._device;

    // 1. 优先根据 PID/VID 识别蓝牙模式 (防止被识别为 2.4G)
    if (
      (vendorId === 0x0bda && productId === 0x4853) ||
      (vendorId === 0x2717 && productId === 0x32b0)
    ) {
      return "BLE";
    }

    // 2. 根据 usagePage 识别 2.4G 模式 (优先于 USB 识别，解决 VID/PID 冲突问题)
    const is24G = device?.collections?.some(
      (collection: any) => collection.usagePage === 0xFF01
    );

    if (is24G || productId === 0x3353) {
      return "2.4G";
    }

    // 3. 根据 PID 识别 USB 模式
    if (productId === 0x000a || productId === 0xca89) {
      return "USB";
    }

    return "USB"; // 默认返回USB
  }

  refresh(address: string) {
    this.address = address;
    cache[address] = { hid: initAndConnectDevice(address) };
  }

  get commandQueueWrapper() {
    if (!globalCommandQueue[this.address]) {
      globalCommandQueue[this.address] = {
        isFlushing: false,
        commandQueue: [],
      };
      return globalCommandQueue[this.address];
    }
    return globalCommandQueue[this.address];
  }

  async timeout(time: number) {
    return new Promise((res, rej) => {
      this.commandQueueWrapper.commandQueue.push({
        res,
        rej,
        args: () =>
          new Promise((r) =>
            setTimeout(() => {
              r();
              res(undefined);
            }, time)
          ),
      });
      if (!this.commandQueueWrapper.isFlushing) {
        this.flushQueue();
      }
    });
  }

  async getDeviceData(
    bytes: Array<number> = []
  ): Promise<number[]> {
    return new Promise((res, rej) => {
      this.commandQueueWrapper.commandQueue.push({
        res,
        rej,
        args: ['get', bytes],
      });
      if (!this.commandQueueWrapper.isFlushing) {
        this.flushQueue();
      }
    });
  }

  async sendDeviceData(
    bytes: Array<number> = []
  ): Promise<number[]> {
    return new Promise((res, rej) => {
      this.commandQueueWrapper.commandQueue.push({
        res,
        rej,
        args: ['get', bytes],
      });
      if (!this.commandQueueWrapper.isFlushing) {
        this.flushQueue();
      }
    });
  }
  
  async flushQueue() {
    if (this.commandQueueWrapper.isFlushing === true) {
      return;
    }
    this.commandQueueWrapper.isFlushing = true;
    while (this.commandQueueWrapper.commandQueue.length !== 0) {
      const { res, rej, args } =
        this.commandQueueWrapper.commandQueue.shift() as CommandQueueEntry;
      // This allows us to queue promises in between hid commands, useful for timeouts
      if (typeof args === "function") {
        await args();
        res();
      } else if (args[0] == 'send_report') {
        try {
          const [type, ...dataArgs] = args;
          const ans = await this.webhid_send_report(...dataArgs);
          res(ans)
        } catch (error) {
         rej(error) 
        }

      } else {
        try {
          const [type, ...dataArgs] = args;
          
          const ans = await this.webhid_write_command(...dataArgs);
          res(ans);
          
        } catch (e: any) {
          rej(e);
        }
      }
    }
    this.commandQueueWrapper.isFlushing = false;
  }

  getHID() {
    return cache[this.address].hid;
  }

  async webhid_read_command(): Promise<Uint8Array> {
    return this.getHID().readP();
  }
  // 通过WebHID发送数据到键盘
  async webhid_write_command(
    bytes: Array<number> = []
  ): Promise<any> {
    const commandBytes = [...bytes];
    const paddedArray = new Array(33).fill(0);
    commandBytes.forEach((val, idx) => {
      paddedArray[idx] = val;
    });

    try {
      // 蓝牙模式下 reportId 可能是 0x03，这里尝试自动适配
      const hid = this.getHID();
      const reportId = hid.reportId;
      await hid.hid_write(paddedArray, reportId);
    } catch (error) {
        console.log(error)
    }

    // console.log("webhid_write_command", paddedArray);
    const buffer = Array.from(await this.webhid_read_command());
    // console.log("webhid_read_command", buffer);
    
    console.debug(
      `Command for ${this.address}`,
      commandBytes,
      "Correct Resp:",
      buffer
    );
    return buffer;
  }


  // 发送HID命令
  async webhid_send_command(
    bytes: Array<number> = []
  ): Promise<any> {
    const commandBytes = [...bytes];
    const paddedArray = new Array(33).fill(0);
    commandBytes.forEach((val, idx) => {
      paddedArray[idx] = val;
    });

    await this.getHID().write(paddedArray);
    console.debug(
      `Command for ${this.address}`,
      commandBytes,
    );
    return 'success';
  }


  async webhid_send_report(
    bytes: Array<number> = []
  ): Promise<any> {
    const commandBytes = [...bytes];
    const paddedArray = new Array(33).fill(0);
    commandBytes.forEach((val, idx) => {
      paddedArray[idx] = val;
    });

    const res = await this.getHID().send(0x00, paddedArray);
    console.debug(
      `Command for ${this.address}`,
      commandBytes, res,
    );
    return res;
  }

  async sendReport(
    bytes: Array<number> = []
  ): Promise<number[]> {
    return new Promise((res, rej) => {
      this.commandQueueWrapper.commandQueue.push({
        res,
        rej,
        args: ['send_report', bytes],
      });
      if (!this.commandQueueWrapper.isFlushing) {
        this.flushQueue();
      }
    });
  }
}

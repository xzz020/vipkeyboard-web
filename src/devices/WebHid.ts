import { FilterDevice, WebHidDevice} from "../types/types";

const globalBuffer: {
  [path: string]: { currTime: number; message: Uint8Array }[];
} = {};

const eventWaitBuffer: {
  [path: string]: ((a: Uint8Array) => void)[];
} = {};

// 发送后，等待500毫秒，如果没有数据，则不再等待
const promisify = (cb: Function) => () => {
  return Promise.race([
    new Promise((res, rej) => {
      cb((e: any, d: any) => {
        if (e) 
          rej(e);
        else 
          res(d);
      });
    }),
    new Promise((resolve, reject) => {
      setTimeout(() => {resolve([])}, 1000)
    })
  ])
};

// 根据usage和usagePage, 筛选HID设备
const filterHIDDevices = (devices: HIDDevice[]) =>
  devices.filter((device) => {
    // 检查是否有匹配的 usagePage 和 usage
    const hasDriverUsage = device.collections?.some(
      (collection) =>
        (collection.usagePage === 0xFF00 && collection.usage === 0x0001) || // USB
        (collection.usagePage === 0xFF01 && collection.usage === 0x0010)    // 2.4G
    );

    // 检查是否是特定的蓝牙设备
    const isBluetoothDevice = 
      (device.vendorId === 0x0bda && device.productId === 0x4853) ||
      (device.vendorId === 0x2717 && device.productId === 0x32b0);

    return hasDriverUsage || isBluetoothDevice;
  });

// 生成一个随机的地址
const getRandomAdress = () => {
  return (
    (self.crypto && self.crypto.randomUUID && self.crypto.randomUUID()) ||
    `path:${Math.random()}`
  );
};

// 添加设备信息
const addDeviceInfo = (device: HIDDevice): WebHidDevice => {
  const address = (device as any)._address || getRandomAdress();
  (device as any)._address = address;

  // 从设备信息中获取报告信息
  let reportId = 0;
  let reportSize = 0;
  let reportCount = 0;

  // 遍历所有集合，获取第一个有效的输出报告信息
  const collections = device.collections || [];
  for (const collection of collections) {
    if (collection.outputReports?.length) {
      const report = collection.outputReports[0];
      if (report.reportId !== undefined && report.items?.[0]) {
        reportId = report.reportId;
        reportSize = report.items[0].reportSize || 0;
        reportCount = report.items[0].reportCount || 0;
        break;
      }
    }
  }

  // 打印报告信息
  console.log("Device Report Info:", { reportId, reportSize, reportCount });

  const HIDDevice = {
    _device: device,
    interface: 0x0002,
    vendorId: device.vendorId ?? -1,
    productId: device.productId ?? -1,
    address,
    productName: device.productName,
    reportId,
    reportSize,
    reportCount
  } as WebHidDevice;

  return (WebHid.hid_cache[address] = HIDDevice);
};

export const WebHid = {

  // HID设备缓存
  hid_cache: {} as { [address: string]: WebHidDevice },

  requestDevice: async (filters: FilterDevice[] = []) => {
    // 请求用户选择 HID 设备
    const devices = await navigator.hid.requestDevice({
      filters: filters
    });
    // 添加设备
    devices.forEach(addDeviceInfo);
    const sortDevices = devices.sort((a, b) => a.productId - b.productId)
    return sortDevices[0];
  },

  getFilteredDevices: async () => {
    try {
      const hidDevices = filterHIDDevices(await navigator.hid.getDevices());
      return hidDevices;
    } catch (e) {
      return [];
    }
  },

  devices: async (requestAuthorize = false, filters:FilterDevice[] = []) => {
    if (requestAuthorize) {
      try {
        await WebHid.requestDevice(filters);
      } catch (error) {
        console.error("requestDevice error:", error);
      }
    }
    
    let devices = await WebHid.getFilteredDevices();
    
    // 如果没有找到设备且没有请求授权，尝试不带过滤条件的 getDevices (针对蓝牙)
    if (devices.length === 0 && !requestAuthorize) {
      try {
        const allDevices = await navigator.hid.getDevices();
        // 这里的 filterHIDDevices 内部已经包含了对蓝牙 VID/PID 的识别
        const filtered = filterHIDDevices(allDevices);
        if (filtered.length > 0) {
          return filtered.map(addDeviceInfo);
        }
      } catch (e) {}
    }

    return devices.map(addDeviceInfo);
  }
};

export class HidDeivce {

  _hidDevice: WebHidDevice | undefined;
  reportId: number = -1;
  reportSize: number = -1;
  reportCount: number = -1;
  interface: number = -1;
  vendorId: number = -1;
  productId: number = -1;
  productName: string = "";
  address: string = "";
  openPromise: Promise<void> = Promise.resolve();
  constructor(address: string) {
    
    if (address == 'demo') {
      this.vendorId = 0x9a9a;
      this.productId = 0xbaba;
      this.productName = 'Test'
      return ;
    }

    this._hidDevice = WebHid.hid_cache[address];
    if (this._hidDevice) {
      this.vendorId = this._hidDevice.vendorId;
      this.productId = this._hidDevice.productId;
      this.address = this._hidDevice.address;
      this.interface = this._hidDevice.interface;
      this.productName = this._hidDevice.productName;
      this.reportId = this._hidDevice.reportId;
      this.reportSize = this._hidDevice.reportSize;
      this.reportCount = this._hidDevice.reportCount;
      globalBuffer[this.address] = globalBuffer[this.address] || [];
      eventWaitBuffer[this.address] = eventWaitBuffer[this.address] || [];
      if (!this._hidDevice._device.opened) {
        this.open();
      }
    }
  }

  async open() {
    if (this._hidDevice && !this._hidDevice._device.opened) {
      this.openPromise = this._hidDevice._device.open();
      this.setupListeners();
      try {
        await this.openPromise;
      } catch (error) {
       console.log(error) 
      }
    }
    return Promise.resolve();
  }

  // 添加Input事件监听
  addListeners(fn: (this: HIDDevice, ev: HIDInputReportEvent) => any) {
    if (this._hidDevice) {
      this._hidDevice._device.oninputreport = fn;
    }
  }

  // 安装Input事件监听
  setupListeners() {
    if (this._hidDevice) {
      this._hidDevice._device.addEventListener("inputreport", (e) => {
        if (eventWaitBuffer[this.address].length !== 0) {
          // It should be impossible to have a handler in the buffer
          // that has a ts that happened after the current message
          // came in
          (eventWaitBuffer[this.address].shift() as any)(
            new Uint8Array(e.data.buffer)
          );
        } else {
          globalBuffer[this.address].push({
            currTime: Date.now(),
            message: new Uint8Array(e.data.buffer),
          });
        }
      });
    }
  }

  read(fn: (err?: Error, data?: ArrayBuffer) => void) {
    eventWaitBuffer[this.address] = [];
    this.fastForwardGlobalBuffer(Date.now());
    if (globalBuffer[this.address].length > 0) {
      // this should be a noop normally
      fn(undefined, globalBuffer[this.address].shift()?.message as any);
    } else {
      eventWaitBuffer[this.address].push((data) => fn(undefined, data as any));
    }
  }

  readP = promisify((arg: any) => this.read(arg));

  fastForwardGlobalBuffer(time: number) {
    let messagesLeft = globalBuffer[this.address].length;
    while (messagesLeft) {
      messagesLeft--;
      // message in buffer happened before requested time
      if (globalBuffer[this.address][0].currTime < time) {
        globalBuffer[this.address].shift();
      } else {
        break;
      }
    }
  }

  // hid 写入数据
  async hid_write(buffer: number[], reportId?: number) {
    await this.openPromise;
    const data = new Uint8Array(buffer.slice(1));
    const targetReportId = reportId !== undefined ? reportId : this.reportId;
    
    // 如果数据长度超过 reportCount，则截断数据
    if (data.length > this.reportCount) {
      const truncatedData = data.slice(0, this.reportCount);
      await this._hidDevice?._device.sendReport(targetReportId, truncatedData);
    } else {
      await this._hidDevice?._device.sendReport(targetReportId, data);
    }
  }

  // hid 发送 feature数据
  async hid_send_feature_report(reportId: number, buffer: number[]) {
    await this.openPromise;
    const data = new Uint8Array(buffer.slice(1));
    await this._hidDevice?._device.sendFeatureReport(this.reportId, data);
    return await this._hidDevice?._device.receiveFeatureReport(this.reportId);
  }

  // hid 获取 feature数据
  async hid_get_feature_report(reportId: number, buffer: number[]) {
    await this.openPromise;
    const data = new Uint8Array(buffer.slice(1));
    return await this._hidDevice?._device.receiveFeatureReport(reportId);
  }
}
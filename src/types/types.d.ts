// 设备信息
export type DeviceInfo = {
    vendorId: number;
    productId: number;
    productName: string;
    protocol?: number;
    ic_type?: number;
    firmware_version?: number;
    report_max?: number;
    charge_flag?: number;
    battery_value?: number;
    connect_status?: number;
};

// 按键项
export type KeyItem = {
    row: number,
    col: number,
    x: number,
    y: number,
    h: number,
    w: number,
    code: number,
    index: number,
    name: string,
    mode: number
}
// 键盘按键布局
export type KBKeyLayout = {
    width: number,
    height: number,
    bg_width: number,
    bg_height: number,
    key_scale: number,
    keys: KeyItem[]
}

// 灯光信息
export type LightInfo = {
    name: string,
    lang: string,
    status: number,     // 开关状态
    type: number,       // 灯光类型
    mode: number,       // 灯光模式
    brightness: number, // 亮度
    speed: number,      // 速度
    direction: number,  // 方向
    colorful: number,   // 彩色标志
    colorValue: number,
    colorIndex: number,
    lockWin: number,    // 锁定窗口
    lockAltF4: number,  // 锁定Alt+F4
    lockAltTab: number, // 锁定Alt+Tab
}

// 按键信息
export type KeyInfo = {
    index: number,      // 按键索引 (0-127)
    layer: number,      // 层索引 (0: 标准层, 1: Fn层)
    keyValue: number,   // 按键值
    keyName: string,    // 按键名称
    lang: string,       // 语言标识
    type: number,       // 按键类型
    code1: number,      // 代码1
    code2: number,      // 代码2
    code3: number,      // 代码3
    fnName1: string,    // 功能键名称1
    fnType: number,     // 按键类型
    fnCode1: number,    // 代码1
    fnCode2: number,    // 代码2
    fnCode3: number,    // 代码3
}

// 按键颜色
export type KeyColor = {
    index: number,      // 按键索引 (0-127)
    keyValue: number,   // 按键值
    keyName: string,    // 按键名称
    keyColor: string,   // 按键颜色
}

export type KeyboardProfile = {
    name: string,
    active: boolean,
    kbKeys: KeyInfo[],
    lightInfo: LightInfo[],
    keyColor: KeyColor[],
}

export type MacroAction = {
    name: string,   //显示名称
    code: number,   //按键值
    type: number,   // 1 鼠标， 2 键盘
    action: number, // 1 按下 2 松开 3向下滚动 4向上滚动 5 左滚动 6右滚动
    time?: number,
    delay?: number  //延时
}

export type MacroProfile = {
    name: string,
    type: number,
    count?: number,
    list: MacroAction[]
}

export type FilterDevice = {
    vendorId?: number,
    productId?: number,
    usagePage?: number,
    usage?: number,
}


export type DeviceInfo = {
    vendorId: number;
    productId: number;
    productName: string;
    protocol?: number;
};

export type Device = DeviceInfo & {
    address: string;
    productName: string;
    interface: number;
};

export type WebHidDevice = Device & {
    _device: HIDDevice,
    reportId: number,
    reportSize: number,
    reportCount: number
}

export type KeyCodeInfo = {
    name: string,
    code: string,
    type: number,
    code1: number,
    code2: number,
    code3: number,
    lang: string
}

export type KBFuncInfo = {
    profile: number,
    fnLayer: number,
    reportRate: number,
    macMode: number,
    keyRespond: number,
    lockWin: number,
    lockAltF4: number,
    lockAltTab: number,
    sleepTimer: number,
    hibernateTimer: number,
}
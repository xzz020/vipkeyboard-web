"use client";

import { MainContext } from "@/src/providers/MainProvider";
import { MacroAction } from "@/src/types/types";
import {
  Button,
  Flex,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  NumberInput,
  NumberInputField,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  Text,
  Box,
  HStack,
  IconButton,
} from "@chakra-ui/react";
import { EditIcon } from "@chakra-ui/icons";
import type { UIEvent } from "react";
import {
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  useLayoutEffect,
} from "react";
import { evtToAction } from "@/src/libs/macro";

/** 与 globals.css 中虚拟行 contain-intrinsic-size 一致，用于窗口化渲染 */
const MACRO_ACTION_ROW_HEIGHT = 48;
const MACRO_ACTION_OVERSCAN = 8;

function MacroActionList({
  list,
  onChange,
  startRecord,
}: {
  list: MacroAction[];
  onChange: Function;
  startRecord?: boolean;
}) {
  const [selected, setSelected] = useState(-1);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { 
    isOpen: isEditModalOpen, 
    onOpen: onEditModalOpen, 
    onClose: onEditModalClose 
  } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [newKeyAction, setNewKeyAction] = useState<MacroAction | null>(null);
  const [isListeningForKey, setIsListeningForKey] = useState(false);
  const toast = useToast();

  const delAction = () => {
    if (startRecord) return; // 录制期间禁止删除
    if (list.length == 0) {
      return;
    }
    list.splice(selected, 1);
    onChange([...list]);
    setSelected(-1);
  };

  // 开始编辑按键
  const startEditKey = (index: number) => {
    if (startRecord) return;
    setEditingIndex(index);
    setNewKeyAction(null);
    setIsListeningForKey(true);
    onEditModalOpen();
  };

  // 检测新按键
  const detectNewKey = useCallback((event: KeyboardEvent) => {
    if (!isListeningForKey) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    if (event.repeat) return;
    
    const action = evtToAction(event);
    if (action) {
      setNewKeyAction(action);
      setIsListeningForKey(false);
    }
  }, [isListeningForKey]);

  // 添加/移除键盘事件监听
  useEffect(() => {
    if (isListeningForKey) {
      document.addEventListener("keydown", detectNewKey);
      document.addEventListener("keyup", detectNewKey);
    } else {
      document.removeEventListener("keydown", detectNewKey);
      document.removeEventListener("keyup", detectNewKey);
    }

    return () => {
      document.removeEventListener("keydown", detectNewKey);
      document.removeEventListener("keyup", detectNewKey);
    };
  }, [detectNewKey, isListeningForKey]);

  // 确认编辑按键
  const confirmEditKey = () => {
    if (editingIndex < 0 || !newKeyAction) return;

    const newList = list.map((action, index) => {
      if (index === editingIndex) {
        return {
          ...action,
          name: newKeyAction.name,
          code: newKeyAction.code,
          type: newKeyAction.type
        };
      }
      return action;
    });

    onChange(newList);
    closeEditModal();
    
    toast({
      title: t("30"),
      description: `${t("31")} ${newKeyAction.name}`,
      status: "success",
      duration: 2000,
      isClosable: true,
      position: "top",
      variant: "subtle",
    });
  };

  // 关闭编辑模态框
  const closeEditModal = () => {
    setIsListeningForKey(false);
    setEditingIndex(-1);
    setNewKeyAction(null);
    onEditModalClose();
  };

  // 重新开始检测按键
  const restartKeyDetection = () => {
    setNewKeyAction(null);
    setIsListeningForKey(true);
  };

  const moveUp = () => {
    if (startRecord) return; // 录制期间禁止移动
    if (list.length == 0) {
      return;
    }
    if (selected != 0) {
      const downAction = list[selected - 1];
      const upAction = list[selected];
      const headAction = list.slice(0, selected - 1);
      const tailAction = list.slice(selected + 1);

      onChange([...headAction, upAction, downAction, ...tailAction]);
      setSelected(selected - 1);
    }
  };
  const moveDown = () => {
    if (startRecord) return; // 录制期间禁止移动
    if (list.length == 0) {
      return;
    }
    if (selected != list.length - 1) {
      const downAction = list[selected];
      const upAction = list[selected + 1];
      const headAction = list.slice(0, selected);
      const tailAction = list.slice(selected + 2);
      onChange([...headAction, upAction, downAction, ...tailAction]);
      setSelected(selected + 1);
    }
  };
  const moveTop = () => {
    if (startRecord) return; // 录制期间禁止移动
    if (list.length == 0) {
      return;
    }
    if (selected != 0) {
      const selectAction = list.splice(selected, 1)[0];
      onChange([selectAction, ...list]);
      setSelected(0);
    }
  };
  const moveBottom = () => {
    if (startRecord) return; // 录制期间禁止移动
    if (list.length == 0) {
      return;
    }
    if (selected != list.length - 1) {
      const selectAction = list.splice(selected, 1)[0];
      onChange([...list, selectAction]);
      setSelected(list.length);
    }
  };

  const changeDelay = (value: number, select: number) => {
    if (startRecord) return; // 录制期间禁止修改延迟
    if (list.length == 0) {
      return;
    }
    const newList = list.map((action, index) =>
      index == select ? { ...action, delay: value } : action
    );
    onChange(newList);
  };

  const clearAllActions = () => {
    if (startRecord) return; // 录制期间禁止清空
    if (list.length > 0) {
      onOpen();
    }
  };

  const confirmClearAllActions = () => {
    onChange([]);
    setSelected(-1);
    onClose();
  };

  const { t } = useContext(MainContext);

  const scrollRef = useRef<HTMLDivElement>(null);
  const prevListLenRef = useRef(list.length);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportH, setViewportH] = useState(400);

  const onScrollPane = useCallback((e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => setViewportH(el.clientHeight || 400);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 动作数量增加时滚动到底部（录制连续追加、插入按键等）
  useLayoutEffect(() => {
    if (list.length > prevListLenRef.current) {
      const el = scrollRef.current;
      if (el) {
        requestAnimationFrame(() => {
          el.scrollTop = el.scrollHeight;
          setScrollTop(el.scrollTop);
        });
      }
    }
    prevListLenRef.current = list.length;
  }, [list.length]);

  const totalScrollHeight = list.length * MACRO_ACTION_ROW_HEIGHT;
  const startIdx = Math.max(
    0,
    Math.floor(scrollTop / MACRO_ACTION_ROW_HEIGHT) - MACRO_ACTION_OVERSCAN
  );
  const endIdx = Math.min(
    list.length,
    Math.ceil((scrollTop + viewportH) / MACRO_ACTION_ROW_HEIGHT) +
      MACRO_ACTION_OVERSCAN
  );

  // 透明背景样式
  const transparentBgStyle = {
      backgroundColor: "rgba(255, 255, 255, 0.8)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: "1px solid rgba(255, 165, 0, 0.2)",
      borderRadius: "12px",
      boxShadow: "0 4px 20px rgba(255, 165, 0, 0.08)"
    };

  return (
    <div 
      className="p-0 macro-action-list flex flex-col h-[535px]"
    >
      {/* 清空确认对话框 */}
      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
        isCentered
      >
        <AlertDialogOverlay bg="rgba(0, 0, 0, 0.4)" backdropFilter="blur(8px)">
          <AlertDialogContent
            bg="rgba(255, 255, 255, 0.35)"
            backdropFilter="blur(10px)"
            borderRadius="12px"
            boxShadow="0 8px 32px rgba(0, 0, 0, 0.15)"
            border="1px solid rgba(255, 255, 255, 0.3)"
            p={4}
            maxW="md"
            mx="auto"
          >
            <AlertDialogHeader 
              fontSize="lg" 
              fontWeight="bold" 
              color="rgba(0, 0, 0, 0.8)"
              pb={2}
              textAlign="center"
            >
              {t("556")}
            </AlertDialogHeader>

            <AlertDialogBody
              color="rgba(0, 0, 0, 0.7)"
              fontSize="md"
              pb={6}
              textAlign="center"
            >
              {t("557")}
            </AlertDialogBody>

            <AlertDialogFooter 
              justifyContent="center" 
              gap={3}
            >
              <Button 
                ref={cancelRef} 
                onClick={onClose}
                variant="outline"
                borderColor="gray.300"
                _hover={{ bg: "rgba(0, 0, 0, 0.05)" }}
                minW="80px"
              >
                {t("559")}
              </Button>
              <Button 
                colorScheme="red" 
                onClick={confirmClearAllActions}
                boxShadow="0 2px 6px rgba(255, 0, 0, 0.2)"
                _hover={{ bg: "red.500" }}
                minW="80px"
              >
                {t("558")}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>

      {/* 编辑按键模态框 */}
      <Modal 
        isOpen={isEditModalOpen} 
        onClose={closeEditModal}
        isCentered
        closeOnOverlayClick={false}
      >
        <ModalOverlay bg="rgba(0, 0, 0, 0.4)" backdropFilter="blur(8px)" />
        <ModalContent
          bg="rgba(255, 255, 255, 0.95)"
          backdropFilter="blur(20px)"
          borderRadius="16px"
          boxShadow="0 8px 32px rgba(255, 165, 0, 0.15)"
          border="1px solid rgba(255, 165, 0, 0.2)"
          maxW="400px"
        >
          <ModalHeader
            textAlign="center"
            color="rgb(15, 23, 42)"
            fontSize="lg"
            fontWeight="600"
          >
            {t("1030")}
          </ModalHeader>
          
          <ModalBody pb={6}>
            <Box textAlign="center">
              {editingIndex >= 0 && (
                <Text mb={4} color="rgb(71, 85, 105)">
                  {t("1031")} <Text as="span" fontWeight="600" color="rgb(255, 140, 0)">{list[editingIndex]?.name}</Text>
                </Text>
              )}
              
              {isListeningForKey ? (
                <Box
                  p={6}
                  border="2px dashed rgba(255, 165, 0, 0.4)"
                  borderRadius="12px"
                  bg="rgba(255, 165, 0, 0.05)"
                  textAlign="center"
                >
                  <Text fontSize="lg" fontWeight="600" color="rgb(255, 140, 0)" mb={2}>
                  {t("1032")}
                  </Text>
                  <Text fontSize="sm" color="rgb(100, 116, 139)">
                  {t("1033")}
                  </Text>
                </Box>
              ) : newKeyAction ? (
                <Box
                  p={6}
                  border="2px solid rgba(34, 197, 94, 0.4)"
                  borderRadius="12px"
                  bg="rgba(34, 197, 94, 0.05)"
                  textAlign="center"
                >
                  <Text fontSize="lg" fontWeight="600" color="rgb(34, 197, 94)" mb={2}>
                  {t("1034")}
                  </Text>
                  <Text fontSize="lg" fontWeight="600" color="rgb(15, 23, 42)">
                    {newKeyAction.name}
                  </Text>
                </Box>
              ) : null}
            </Box>
          </ModalBody>

          <ModalFooter justifyContent="center" gap={3}>
            <Button
              variant="outline"
              onClick={closeEditModal}
              borderColor="rgba(255, 165, 0, 0.4)"
                  color="rgb(255, 140, 0)"
              _hover={{ bg: "rgba(243, 162, 13, 0.1)" }}
            >
              {t("1035")}
            </Button>
            
            {newKeyAction ? (
              <>
                <Button
                  variant="outline"
                  onClick={restartKeyDetection}
                  borderColor="rgba(255, 165, 0, 0.4)"
                  color="rgb(255, 140, 0)"
                  _hover={{ bg: "rgba(255, 165, 0, 0.1)" }}
                >
                  {t("1036")}
                </Button>
                <Button
                  bg="rgb(255, 140, 0)"
                  color="white"
                  onClick={confirmEditKey}
                  _hover={{ bg: "rgb(255, 120, 0)" }}
                  boxShadow="0 4px 12px rgba(255, 165, 0, 0.3)"
                >
                  {t("1037")}
                </Button>
              </>
            ) : null}
          </ModalFooter>
        </ModalContent>
      </Modal>

      <div className="flex-1 min-h-0 flex flex-col">
        <div
          className="flex flex-col flex-1 min-h-0 overflow-hidden panel-main-fg pr-2"
          style={transparentBgStyle}
        >
          <div className="macro-action-header shrink-0 border-b border-black/5">
            <div>{t("531")}</div>
            <div>{t("532")}</div>
            <div>{t("533")}</div>
            <div>{t("534")}</div>
          </div>
          <div
            ref={scrollRef}
            onScroll={onScrollPane}
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <div
              className="relative w-full"
              style={{ height: totalScrollHeight }}
            >
              <div
                className="absolute left-0 right-0 top-0 w-full"
                style={{
                  transform: `translateY(${startIdx * MACRO_ACTION_ROW_HEIGHT}px)`,
                }}
              >
                {list.slice(startIdx, endIdx).map((action, sliceI) => {
                  const index = startIdx + sliceI;
                  return (
                    <div
                      className="macro-action-row"
                      key={index}
                      onClick={() => {
                        if (startRecord) return;
                        setSelected(index);
                      }}
                      data-selected={index === selected}
                      onContextMenu={() => {}}
                      style={{
                        height: MACRO_ACTION_ROW_HEIGHT,
                        boxSizing: "border-box",
                        pointerEvents: startRecord ? "none" : "auto",
                        opacity: startRecord ? 0.6 : 1,
                        cursor: startRecord ? "not-allowed" : "pointer",
                      }}
                    >
                      <div className="text-sm text-center">{action.name}</div>
                      <div>
                        {action.action === 1 && t("525")}
                        {action.action === 0 && t("526")}
                        {action.action === 3 && t("537")}
                        {action.action === 4 && t("536")}
                        {action.action === 5 && t("540")}
                        {action.action === 6 && t("541")}
                      </div>
                      <div>
                        <NumberInput
                          className="!border-none"
                          value={action.delay}
                          min={1}
                          max={65535}
                          isDisabled={startRecord}
                          onClick={(event) => {
                            if (startRecord) return;
                            const target = event.target as HTMLInputElement;
                            target.select();
                          }}
                          onBlur={(evt) => {
                            if (startRecord) return;
                            const value = parseInt(
                              (evt.target as HTMLInputElement).value,
                              10
                            );
                            if (isNaN(value) || value < 1) {
                              changeDelay(1, index);
                            } else if (value > 65535) {
                              changeDelay(65535, index);
                            }
                          }}
                          onChange={(_s, n) => {
                            if (startRecord) return;
                            let v = n;
                            if (v < 1) v = 1;
                            if (v > 65535) v = 65535;
                            changeDelay(v, index);
                          }}
                        >
                          <NumberInputField
                            border={"none"}
                            padding={0}
                            textAlign={"right"}
                          />
                        </NumberInput>
                      </div>
                      <div className="h-5 flex items-center justify-center gap-1">
                        <IconButton
                          aria-label="编辑按键"
                          icon={<EditIcon />}
                          size="xs"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditKey(index);
                          }}
                          isDisabled={startRecord}
                          style={{
                            opacity: startRecord ? 0.6 : 1,
                            pointerEvents: startRecord ? "none" : "auto",
                          }}
                          _hover={{
                            bg: "rgba(255, 165, 0, 0.1)",
                            color: "rgb(255, 140, 0)",
                          }}
                        />
                        <Menu>
                          <MenuButton disabled={startRecord}>
                            <svg
                              className="h-5"
                              viewBox="0 0 1024 1024"
                              version="1.1"
                              xmlns="http://www.w3.org/2000/svg"
                              p-id="25981"
                              width="32"
                              height="32"
                              style={{
                                opacity: startRecord ? 0.6 : 1,
                                pointerEvents: startRecord ? "none" : "auto",
                              }}
                            >
                              <path
                                d="M512 128c-46.933333 0-85.333333 38.4-85.333333 85.333333s38.4 85.333333 85.333333 85.333334 85.333333-38.4 85.333333-85.333334-38.4-85.333333-85.333333-85.333333z m0 597.333333c-46.933333 0-85.333333 38.4-85.333333 85.333334s38.4 85.333333 85.333333 85.333333 85.333333-38.4 85.333333-85.333333-38.4-85.333333-85.333333-85.333334z m0-298.666666c-46.933333 0-85.333333 38.4-85.333333 85.333333s38.4 85.333333 85.333333 85.333333 85.333333-38.4 85.333333-85.333333-38.4-85.333333-85.333333-85.333333z"
                                p-id="25982"
                                fill="#e6e6e6"
                              />
                            </svg>
                          </MenuButton>
                          <MenuList
                            p={0}
                            color={"gray"}
                            overflow={"hidden"}
                            fontSize={".85rem"}
                            minW={"3.5rem"}
                            textAlign={"center"}
                            borderRadius={"2px"}
                          >
                            <MenuItem onClick={() => moveTop()}>
                              {t("535")}
                            </MenuItem>
                            <MenuItem onClick={() => moveUp()}>
                              {t("536")}
                            </MenuItem>
                            <MenuItem onClick={() => moveDown()}>
                              {t("537")}
                            </MenuItem>
                            <MenuItem onClick={() => moveBottom()}>
                              {t("538")}
                            </MenuItem>
                          </MenuList>
                        </Menu>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Flex
        justifyContent="flex-end"
        w="100%"
        gap={"1rem"}
        className="py-3 pr-2 h-[60px]"
      >
        <Button
          className="main-btn !px-6 !text-white"
          w="100px"
          colorScheme="red"
          variant="outline"
          onClick={clearAllActions}
          isDisabled={list.length === 0 || startRecord}
          opacity={startRecord ? 0.6 : 1}
          cursor={startRecord ? "not-allowed" : "pointer"}
          _hover={{ 
            bg: startRecord ? "transparent" : "rgba(255, 0, 0, 0.1)" 
          }}
        >
          {t("555")}
        </Button>
        
        <Button
          className="main-btn !px-6 w-20 !text-white"
          w="100px"
          onClick={() => delAction()}
          isDisabled={startRecord}
          opacity={startRecord ? 0.6 : 1}
          cursor={startRecord ? "not-allowed" : "pointer"}
          _hover={{
            bg: startRecord ? "transparent" : undefined
          }}
        >
          {t("505")}
        </Button>
      </Flex>
    </div>
  );
}

export default MacroActionList;

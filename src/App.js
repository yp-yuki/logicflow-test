import LogicFlow from '@logicflow/core';
import '@logicflow/core/dist/index.css';
import { useEffect, useRef } from 'react';
import './App.css';
import sequence from './edge';

const App = () => {
  const refContainer = useRef(null);

  const data = [
    {
      "id": "30",
      "parentId": "12",
      "name": "v1",
      "description": ""
    },
    {
      "id": "32",
      "parentId": "29",
      "name": "v12",
      "description": ""
    },
    {
      "id": "29",
      "parentId": "12",
      "name": "v123",
      "description": ""
    },
    {
      "id": "33",
      "parentId": "29",
      "name": "v12_1",
      "description": ""
    },
    {
      "id": "34",
      "parentId": "12",
      "name": "v1_复制",
      "description": ""
    },
    {
      "id": "31",
      "parentId": "12",
      "name": "v2",
      "description": ""
    },
    {
      "id": "39",
      "parentId": "12",
      "name": "v2_复制",
      "description": ""
    },
    {
      "id": "12",
      "parentId": null,
      "name": "版本2",
      "description": "描述描述"
    }
  ];

  // 计算节点层级和位置
  const calculateLayout = (data) => {
    const nodes = [];
    const edges = [];

    // 找到根节点
    const rootNode = data.find(item => !item.parentId);
    if (!rootNode) return { nodes, edges };

    // 按层级分组
    const levelMap = new Map();

    // 添加根节点到第0层
    levelMap.set(0, [rootNode]);

    // 递归查找子节点
    const findChildren = (parentId, level) => {
      const children = data.filter(item => item.parentId === parentId);
      if (children.length === 0) return;

      const nextLevel = level + 1;
      if (!levelMap.has(nextLevel)) {
        levelMap.set(nextLevel, []);
      }
      levelMap.get(nextLevel).push(...children);

      // 递归处理子节点
      children.forEach(child => {
        findChildren(child.id, nextLevel);
      });
    };

    findChildren(rootNode.id, 0);

    // 计算画布尺寸
    const containerWidth = window.innerWidth - 32;
    const containerHeight = window.innerHeight - 120;

    // 设置节点位置
    levelMap.forEach((items, level) => {
      const x = 100 + (level * 200);

      // 计算该层节点的垂直位置（均匀分布）
      const itemCount = items.length;
      const verticalSpacing = containerHeight / (itemCount + 1);

      items.forEach((item, index) => {
        const y = (index + 1) * verticalSpacing;

        nodes.push({
          id: item.id,
          type: 'circle',
          x: x,
          y: y,
          text: item.name,
          properties: {
            r: 30,
            description: item.description
          }
        });

        // 创建父子关系的边
        if (item.parentId) {
          edges.push({
            id: `edge-${item.parentId}-${item.id}`,
            type: 'bezier',
            sourceNodeId: item.parentId,
            targetNodeId: item.id,
            text: '自动连接',
            properties: {
              isAuto: true
            }
          });
        }
      });
    });

    return { nodes, edges };
  };

  // 初始化 LogicFlow
  useEffect(() => {
    if (!refContainer.current) return;

    const lf = new LogicFlow({
      container: refContainer.current,
      width: window.innerWidth - 32,
      height: window.innerHeight - 120,
      grid: {
        size: 10,
        visible: true,
        type: 'dot'
      },
      keyboard: {
        enabled: true
      },
      edgeGenerator: (sourceNode, targetNode, currentEdge) => {
        console.log(sourceNode)
        console.log(targetNode)
        // 起始节点类型 rect 时使用 自定义的边 custom-edge
        if (sourceNode && targetNode) return 'sequence'
      },
      stopScrollGraph: true, //禁止滚动
      // stopZoomGraph: true
    });
    // 设置主题
    lf.setTheme({
      circle: {
        stroke: '#4b6cb7',
        fill: '#fff',
        strokeWidth: 2,
      },
      bezier: {
        stroke: '#3451F1',
        strokeWidth: 1.5,
        strokeDasharray: '5, 5',
      },
      nodeText: {
        color: '#333',
        fontSize: 18,
      },
      edgeText: {
        color: '#3451F1',
        background: {
          fill: '#F2F131',
        },
        fontSize: 16
      }
    });

    // 注册手动连接的边类型（虚线）
    lf.register(sequence);
    // 手动连线时使用虚线样式
    lf.on('edge:add', ({ data }) => {
      console.log(data)
      // 检查是否自动生成的边，如果不是则设置为手动连接
      if (!data.properties?.isAuto) {
        const edgeData = lf.getEdgeDataById(data.id)
        console.log(edgeData)
        // edgeData.text = '新的文本内容';
        // 应用修改
        lf.updateText(data.id, '手动连接');
      }
    });
    // 自定义右键菜单
    const createCustomMenu = (type, x, y) => {
      const menu = document.createElement('div');
      menu.className = 'custom-menu';
      menu.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        background: white;
        border: 1px solid #e4e7ed;
        border-radius: 6px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        z-index: 1000;
        min-width: 120px;
      `;

      if (type === 'node') {
        menu.innerHTML = `
          <div class="menu-item" data-action="add">添加节点</div>
          <div class="menu-item" data-action="edit">编辑节点</div>
          <div class="menu-item" data-action="copy">复制节点</div>
          <div class="menu-item" data-action="delete">删除节点</div>
        `;
      } else if (type === 'edge') {
        menu.innerHTML = `
          <div class="menu-item" data-action="edit-text">编辑标签</div>
          <div class="menu-item" data-action="set-manual">设为手动连接</div>
          <div class="menu-item" data-action="set-auto">设为自动连接</div>
          <div class="menu-item" data-action="delete">删除连线</div>
        `;
      }

      return menu;
    };

    // 显示自定义菜单
    const showMenu = (type, position, data) => {
      hideMenu(); // 隐藏之前的菜单

      const menu = createCustomMenu(type, position.x, position.y);
      menu.dataset.targetId = data.id;
      document.body.appendChild(menu);

      // 菜单项点击事件
      menu.addEventListener('click', (e) => {
        if (e.target.classList.contains('menu-item')) {
          const action = e.target.dataset.action;
          handleMenuAction(action, data, type);
        }
        hideMenu();
      });

      // 点击其他地方隐藏菜单
      setTimeout(() => {
        document.addEventListener('click', hideMenu);
      }, 0);
    };

    // 隐藏菜单
    const hideMenu = () => {
      const menu = document.querySelector('.custom-menu');
      if (menu) {
        menu.remove();
        document.removeEventListener('click', hideMenu);
      }
    };

    // 处理菜单动作
    const handleMenuAction = (action, data, type) => {
      switch (action) {
        case 'add':
          const newNodeId = `node-${Date.now()}`;
          lf.addNode({
            id: newNodeId,
            type: 'circle',
            x: data.x + 100,
            y: data.y,
            text: '新节点',
            properties: {
              r: 30,
            }
          });
          break;

        case 'edit':
          if (type === 'node') {
            const newName = prompt('请输入节点名称:', data.text?.value || data.text);
            if (newName) {
              lf.updateText(data.id, newName);
            }
          } else if (type === 'edge') {
            const newText = prompt('请输入连线标签:', data.text?.value || data.text || '');
            if (newText !== null) {
              lf.updateText(data.id, newText);
            }
          }
          break;

        case 'copy':
          const copyNodeId = `node-${Date.now()}`;
          lf.addNode({
            id: copyNodeId,
            type: 'circle',
            x: data.x + 60,
            y: data.y + 60,
            text: `${data.text?.value || data.text}_复制`,
            properties: {
              r: 30,
            }
          });
          break;

        case 'delete':
          if (type === 'node') {
            lf.deleteNode(data.id);
          } else if (type === 'edge') {
            lf.deleteEdge(data.id);
          }
          break;

        case 'set-manual':
          const edgeData1 = lf.getEdgeDataById(data.id);
          if (edgeData1) {
            lf.deleteEdge(data.id);
            // 创建新的边对象，避免引用问题
            lf.addEdge({
              id: edgeData1.id,
              type: 'manual-edge',
              sourceNodeId: edgeData1.sourceNodeId,
              targetNodeId: edgeData1.targetNodeId,
              text: edgeData1.text || '手动连接',
              points: edgeData1.points,
              properties: {
                isAuto: false
              }
            });
          }
          break;

        case 'set-auto':
          const edgeData2 = lf.getEdgeDataById(data.id);
          if (edgeData2) {
            lf.deleteEdge(data.id);
            // 创建新的边对象，避免引用问题
            lf.addEdge({
              id: edgeData2.id,
              type: 'bezier',
              sourceNodeId: edgeData2.sourceNodeId,
              targetNodeId: edgeData2.targetNodeId,
              text: edgeData2.text || '自动连接',
              points: edgeData2.points,
              properties: {
                isAuto: true
              }
            });
          }
          break;
      }
    };

    // 修复事件处理
    lf.on('node:contextmenu', ({ data, e }) => {
      console.log(data)
      if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
      showMenu('node', { x: e.clientX, y: e.clientY }, data);
    });

    lf.on('edge:contextmenu', ({ data, e }) => {
      console.log(data)
      if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
      showMenu('edge', { x: e.clientX, y: e.clientY }, data);
    });

    lf.on('blank:contextmenu', ({ e }) => {
      console.log(data)
      if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
      hideMenu();
    });



    // 渲染流程图
    const graphData = calculateLayout(data);
    console.log(graphData)
    lf.render(graphData);

    // 窗口大小变化时调整画布大小
    const handleResize = () => {
      lf.updateEditConfig({
        width: window.innerWidth - 32,
        height: window.innerHeight - 120,
      });
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      hideMenu();
    };
  }, []);

  return (
    <div className="app-container">
      <div className="flow-container" ref={refContainer}></div>
    </div>
  );
};

export default App;
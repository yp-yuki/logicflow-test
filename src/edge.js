import { BezierEdge, BezierEdgeModel, LogicFlow } from '@logicflow/core';
// import { PolylineEdge, PolylineEdgeModel, LogicFlow } from '@logicflow/core';

class SequenceModel extends BezierEdgeModel {

  // 设置边样式
  getEdgeStyle() {
    const style = super.getEdgeStyle();
    const { properties } = this;
    if (properties.isstrokeDashed) {
      style.strokeDasharray = '4, 4';
    }
    style.stroke = 'orange';
    style.text = '手动连线'
    style.strokeDasharray = '4, 4'
    return style;
  }

  // 设置边文本样式
  getTextStyle() {
    const style = super.getTextStyle();
    style.color = '#3451F1';
    style.fontSize = 16;
    style.background = Object.assign({}, style.background, {
      fill: '#F2F131',
    });
    return style;
  }

  // 设置 hover 轮廓样式
  getOutlineStyle() {
    const style = super.getOutlineStyle();
    style.stroke = 'blue';
    return style;
  }
}

export default {
  type: 'sequence',
  view: BezierEdge,
  model: SequenceModel,
};
diagram: flowchart
nodes:
  critical:
    label: Critical Service
    shape: rectangle
    style:
      fill: "#FF6B6B"
      stroke: "#C92A2A"
      strokeWidth: 2
  normal:
    label: Normal Service
    shape: rectangle
    style:
      borderRadius: 999
      fill: "#4ECDC4"
      stroke: "#2C7873"
      strokeWidth: 1
  custom:
    label: Custom Styled
    shape: diamond
    style:
      fill: "#FFD700"
      stroke: "#FF8C00"
      strokeWidth: 3
edges:
  - from: critical
    to: normal
    style:
      stroke: "#495057"
      strokeWidth: 2
  - from: normal
    to: custom


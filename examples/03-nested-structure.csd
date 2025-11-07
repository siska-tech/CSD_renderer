diagram: flowchart
nodes:
  container:
    label: Container Node
    shape: rectangle
    class: container
  container.inner1:
    label: Inner Node 1
    class: container-child
  container.inner2:
    label: Inner Node 2
    class: container-child
  container.nested_container:
    label: Nested Container
    class:
      - container-child
      - nested-container
  container.nested_container.deep1:
    label: Deep Node 1
    class: container-grandchild
  container.nested_container.deep2:
    label: Deep Node 2
    class: container-grandchild
  external:
    label: External Node
edges:
  - from: container
    to: external
  - from: container.inner1
    to: container.inner2
classes:
  container:
    fill: "#F8F9FA"
    stroke: "#ADB5BD"
    strokeDasharray: "6 4"
  container-child:
    fill: "#FFFFFF"
    stroke: "#495057"
  nested-container:
    fill: "#E7F5FF"
    strokeDasharray: "8 4"
  container-grandchild:
    fill: "#FFFFFF"
    stroke: "#343A40"
    strokeDasharray: "2 2"


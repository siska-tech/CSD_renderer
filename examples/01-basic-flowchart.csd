diagram: flowchart
nodes:
  start:
    label: Start
    shape: rectangle
  process1:
    label: Process 1
  decision:
    label: Decision
    shape: diamond
  process2:
    label: Process 2
  end:
    label: End
    shape: rectangle
edges:
  - from: start
    to: process1
  - from: process1
    to: decision
  - from: decision
    to: process2
    label: Yes
  - from: decision
    to: end
    label: No
  - from: process2
    to: end


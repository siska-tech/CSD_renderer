diagram: flowchart
nodes:
  person:
    label: User
    shape: person
  circle:
    label: Circle Node
    shape: circle
  cylinder:
    label: Database
    shape: cylinder
  hexagon:
    label: Process
    shape: hexagon
  parallelogram:
    label: Input/Output
    shape: parallelogram
  rounded:
    label: Rounded Rectangle
    shape: rectangle
    style:
      borderRadius: 999
edges:
  - from: person
    to: circle
  - from: circle
    to: cylinder
  - from: cylinder
    to: hexagon
  - from: hexagon
    to: parallelogram
  - from: parallelogram
    to: rounded


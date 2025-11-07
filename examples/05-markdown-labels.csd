diagram: flowchart
nodes:
  start:
    label: |-
      |md
        **Start Process**
        - Initialize
        - Check status
      |
  process:
    label: |-
      |md
        **Main Process**

        - Step 1
        - Step 2
        - *Step 3*
      |
  end:
    label: |-
      |md
        **End**

        Results:
        - ✅ Success
        - ❌ Error
      |
edges:
  - from: start
    to: process
    label: |-
      |md
        **Go to** Process
      |
  - from: process
    to: end
    label: Complete


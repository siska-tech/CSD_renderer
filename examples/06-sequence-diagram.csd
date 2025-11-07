diagram: sequence
nodes:
  client:
    label: Client
    shape: person
  api:
    label: API Server
    shape: rectangle
  database:
    label: Database
    shape: cylinder
edges:
  - from: client
    to: api
    label: Request
  - from: api
    to: database
    label: Query
  - from: database
    to: api
    label: Result
  - from: api
    to: client
    label: Response


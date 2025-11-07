diagram: cloud
nodes:
  user:
    label: Users
    shape: person
  load_balancer:
    label: Load Balancer
    shape: hexagon
  web_server1:
    label: Web Server 1
    shape: rectangle
  web_server2:
    label: Web Server 2
    shape: rectangle
  database:
    label: Database Cluster
    shape: cylinder
  cache:
    label: Cache
    shape: rectangle
    style:
      borderRadius: 999
edges:
  - from: user
    to: load_balancer
  - from: load_balancer
    to: web_server1
  - from: load_balancer
    to: web_server2
  - from: web_server1
    to: database
  - from: web_server2
    to: database
  - from: web_server1
    to: cache
  - from: web_server2
    to: cache


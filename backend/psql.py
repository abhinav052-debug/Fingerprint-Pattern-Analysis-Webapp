import psycopg2
conn = psycopg2.connect("dbname=fingerprints user=postgres password=1234")
print("Connected successfully!")
conn.close()
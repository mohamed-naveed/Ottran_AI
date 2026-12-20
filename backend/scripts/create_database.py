import pymysql
import os

try:
    # Try connecting without specifying DB first to create it
    connection = pymysql.connect(
        host='localhost',
        user='root',
        password='password' # Default we put in .env
    )
    cursor = connection.cursor()
    cursor.execute("CREATE DATABASE IF NOT EXISTS ottran_ai")
    print("Database ottran_ai created or already exists.")
    connection.close()
except Exception as e:
    print(f"Could not connect to MySQL: {e}")

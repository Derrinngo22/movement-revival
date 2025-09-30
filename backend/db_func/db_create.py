import sqlite3
from sqlite3 import Error 

def create_connection(db_file):
    conn = None
    try:
        conn = sqlite3.connect(db_file)
    except Error as e:
        print(e)
    return conn

def create_table(conn, create_table_sql):
    try:
        c = conn.cursor()
        c.execute(create_table_sql)
    except Error as e:
        print(e)

def insert_injury_data(injury_data):
    conn = create_connection("backend\\injuries.db")
    # injury_data.insert(3, None)
    injury_data = tuple(injury_data)
    sql = ''' INSERT INTO injuries(injury_name, symptoms, causes, photo, sports, rehab, prevention, body_parts)
              VALUES(?,?,?,?,?,?,?,?)'''
    cur = conn.cursor()
    cur.execute(sql, injury_data)
    conn.commit()
    return cur.lastrowid

def add_column(conn, column_info):
    cur = conn.cursor()
    new_column = "ALTER TABLE injuries ADD COLUMN" + column_info
    cur.execute(new_column)

def delete_all_data(conn):
    cur = conn.cursor()
    sql = 'DELETE FROM injuries'
    cur.execute(sql)
    conn.commit()

def drop_table(conn):
    cur = conn.cursor()
    cur.execute("DROP TABLE injuries")
    conn.commit()
    conn.close()

def get_data_body_part(body_part):
    conn = create_connection("backend\\injuries.db")
    cur = conn.cursor()
    cur.execute("SELECT * FROM injuries WHERE body_parts LIKE ?", ("%" + body_part + "%",))
    return cur.fetchall()





if __name__ == "__main__":
    # conn = create_connection("backend\\injuries.db")
    # drop_table(conn)
    # sql_create_injury_table = """CREATE TABLE IF NOT EXISTS injuries (
    #                           id integer PRIMARY KEY,
    #                           injury_name text NOT NULL,
    #                           symptoms text NOT NULL,
    #                           causes text NOT NULL,
    #                           photo blob,
    #                           sports text,
    #                           rehab text NOT NULL,
    #                           prevention text NOT NULL,
    #                           body_parts text NOT NULL
    #                         ); """
    # create_table(conn, sql_create_injury_table)
    print(get_data_body_part("h"))
    # if conn:
    # injury_name = "Test"
    # symptoms = "Symptoms"
    # causes = "Causes"
    # photo = None
    # sports = None
    # rehab = "rehab"
    # prevention = "prevention"
    # body_part = "body_parts"
    # test_data = [injury_name, symptoms, causes, sports, rehab, prevention, body_part]
    # insert_injury_data(test_data)
  
import sys
import os
import subprocess

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    backend_script = os.path.join(script_dir, "..", "backend", "scripts", "create_database.py")
    
    print(f"Running database creation from {backend_script}...")
    venv_python = os.path.join(script_dir, "..", "backend", "venv", "bin", "python")
    
    if not os.path.exists(venv_python):
        venv_python = "python" # fallback

    result = subprocess.run([venv_python, backend_script], capture_output=True, text=True)
    print("STDOUT:", result.stdout)
    if result.stderr:
        print("STDERR:", result.stderr)

if __name__ == "__main__":
    main()

import os
import sys

log = open("/tmp/startup_test.log", "w", buffering=1)  # line-buffered

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'udfitapp.settings')

log.write("1. Testing Django setup...\n"); log.flush()
import django
django.setup()
log.write("2. Django setup OK\n"); log.flush()

log.write("3. Testing views import...\n"); log.flush()
from academic import views
log.write("4. Views imported OK\n"); log.flush()

log.write("5. Testing URL import...\n"); log.flush()
from udfitapp import urls
log.write("6. URLs imported OK\n"); log.flush()

log.write("ALL OK\n"); log.flush()
log.close()
print("Done - check /tmp/startup_test.log")

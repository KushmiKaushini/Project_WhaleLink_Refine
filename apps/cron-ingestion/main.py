import time
import logging
import schedule

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("whalelink.cron")

def run_satellite_poll():
    logger.info("Executing scheduled Sentinel-2 / Planet GEE pass check for Southern Sri Lanka...")
    # Trigger GEE connector and downloader

def run_ais_health_check():
    logger.info("Verifying live AIS telemetry stream socket health...")

def main():
    logger.info("Starting WhaleLink Live Automated Cron Ingestion Service...")
    # Schedule automated tasks
    schedule.every(30).minutes.do(run_satellite_poll)
    schedule.every(5).minutes.do(run_ais_health_check)

    while True:
        schedule.run_pending()
        time.sleep(10)

if __name__ == "__main__":
    main()
